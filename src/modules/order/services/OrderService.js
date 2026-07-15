import crypto from "crypto";
import OrderRepository from "../repositories/OrderRepository.js";
import CartRepository from "../../customer/repositories/CartRepository.js";
import ProductVariant from "../../product/models/ProductVariant.js";
import Coupon from "../../coupon/models/Coupon.js";
import { Tax } from "../../master/models/MasterModels.js";
import AppError from "../../../utils/AppError.js";
import EmailService from "../../../utils/EmailService.js";
import User from "../../auth/models/User.js";

export class OrderService {
  // Helper to generate structured visual Order IDs
  generateOrderId() {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomHex = crypto.randomBytes(3).toString("hex").toUpperCase();
    return `AURA-${dateStr}-${randomHex}`;
  }

  async createCheckout(userId, checkoutData) {
    const { shippingAddress, billingAddress, paymentGateway, couponCode } = checkoutData;

    // 1. Fetch user's active cart
    const cart = await CartRepository.findCartByUserId(userId);
    if (!cart || cart.items.length === 0) {
      throw new AppError("Cannot proceed to checkout. Your shopping cart is empty.", 400);
    }

    // 2. Validate items stock and build order items array
    const orderItems = [];
    let subtotal = 0;

    for (const item of cart.items) {
      const variant = await ProductVariant.findById(item.variant._id).populate("product");
      
      if (!variant || variant.status !== "Active" || variant.isDeleted) {
        throw new AppError(`Item '${item.variant.product.name}' is no longer available`, 400);
      }

      if (variant.stock < item.quantity) {
        throw new AppError(`Insufficient stock for '${variant.product.name}' (Available: ${variant.stock})`, 400);
      }

      const itemPrice = variant.prices.offerPrice || variant.prices.sellingPrice;
      subtotal += itemPrice * item.quantity;

      orderItems.push({
        product: variant.product._id,
        variant: variant._id,
        name: variant.product.name,
        sku: variant.sku,
        color: item.variant.color.name,
        size: item.variant.size.name,
        price: itemPrice,
        quantity: item.quantity
      });
    }

    // 3. Pricing calculations
    // Tax: Fetch from Master Tax rules dynamically
    let taxRate = 12; // Fallback
    try {
      const activeTaxes = await Tax.find({ status: "Active" }).sort({ createdAt: 1 });
      if (activeTaxes && activeTaxes.length > 0) {
        taxRate = activeTaxes[0].rate || taxRate;
      }
    } catch (e) {
      console.warn("Could not fetch tax rate, defaulting to 12%", e);
    }
    const taxAmount = parseFloat((subtotal * (taxRate / 100)).toFixed(2));
    
    // Shipping: Flat 150, free shipping above 5001
    const shippingCharge = subtotal >= 5001 ? 0 : 150;

    // Coupon Discount: fetch and validate from database
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (!coupon) {
        throw new AppError("Invalid or inactive coupon code", 400);
      }

      // Check expiry
      const now = new Date();
      if (coupon.expiryDate && new Date(coupon.expiryDate) < now) {
        throw new AppError("This coupon code has expired", 400);
      }

      // Check min order subtotal
      if (subtotal < coupon.minOrderAmount) {
        throw new AppError(`Minimum order amount of $${coupon.minOrderAmount} is required for this coupon`, 400);
      }

      // Calculate discount amount
      if (coupon.discountType === "percentage") {
        discountAmount = parseFloat((subtotal * (coupon.discountValue / 100)).toFixed(2));
      } else {
        discountAmount = Math.min(coupon.discountValue, subtotal);
      }
    }

    const total = parseFloat((subtotal + taxAmount + shippingCharge - discountAmount).toFixed(2));

    // 4. Stock Reservation: Atomic decrement to prevent race conditions
    for (const item of orderItems) {
      const updatedVariant = await ProductVariant.findOneAndUpdate(
        { _id: item.variant, stock: { $gte: item.quantity } },
        {
          $inc: {
            stock: -item.quantity,
            reservedStock: item.quantity
          }
        },
        { new: true }
      );
      
      if (!updatedVariant) {
        throw new AppError(`Transaction failed: Insufficient stock for ${item.name} during checkout. Someone may have just bought the last item.`, 409);
      }
    }

    // 5. Build payment intent IDs
    let paymentIntentId = null;
    let transactionId = null;
    let paymentStatus = "Pending";
    let orderStatus = "Pending";

    // Mock Gateway Integration keys
    if (paymentGateway === "Stripe") {
      paymentIntentId = `pi_${crypto.randomBytes(12).toString("hex")}`;
      transactionId = `ch_${crypto.randomBytes(12).toString("hex")}`;
    } else if (paymentGateway === "Razorpay") {
      paymentIntentId = `order_${crypto.randomBytes(12).toString("hex")}`;
    } else if (paymentGateway === "COD") {
      paymentStatus = "Pending";
      orderStatus = "Processing"; // COD skips gateway confirmation, directly goes to processing
      
      // Since it is COD, we lock the sale: shift reservedStock to completed purchase
      for (const item of orderItems) {
        await ProductVariant.findByIdAndUpdate(item.variant, {
          $inc: { reservedStock: -item.quantity } // Cleared from reserve since sale is locked
        });
      }
      
      // Clear user's cart
      await CartRepository.deleteCartByUserId(userId);
    }

    const generatedId = this.generateOrderId();

    // 6. Create Order document
    const newOrder = await OrderRepository.createOrder({
      orderId: generatedId,
      user: userId,
      items: orderItems,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      pricing: {
        subtotal,
        taxAmount,
        shippingCharge,
        discountAmount,
        total
      },
      couponCode,
      paymentDetails: {
        gateway: paymentGateway,
        paymentStatus,
        transactionId,
        paymentIntentId
      },
      status: orderStatus,
      timeline: [
        {
          status: "Pending",
          description: `Order successfully created. Payment pending via ${paymentGateway}.`
        }
      ]
    });

    // 7. Send Order Confirmation Email
    try {
      const userDoc = await User.findById(userId);
      if (userDoc) {
        await EmailService.sendOrderConfirmation(userDoc.email, userDoc.name, generatedId, total);
      }
    } catch (emailErr) {
      console.error("Failed to send order confirmation email:", emailErr);
    }

    return newOrder;
  }

  // Stock rollback triggers if checkout expires or payment fails
  async cancelOrExpireOrder(orderId) {
    const order = await OrderRepository.findOrderByOrderId(orderId);
    if (!order) throw new AppError("Order not found", 404);

    // Only allow rollback on Pending orders
    if (order.status !== "Pending" || order.paymentDetails.paymentStatus === "Paid") {
      throw new AppError("Cannot cancel an order that is already paid or processed", 400);
    }

    // Rollback stock: restore stock from reservedStock
    for (const item of order.items) {
      await ProductVariant.findByIdAndUpdate(item.variant, {
        $inc: {
          stock: item.quantity,
          reservedStock: -item.quantity
        }
      });
    }

    order.status = "Cancelled";
    order.paymentDetails.paymentStatus = "Failed";
    
    await OrderRepository.addTimelineEvent(order._id, {
      status: "Cancelled",
      description: "Checkout session expired or transaction payment failed. Stock returned to inventory."
    });

    await order.save();
    return order;
  }

  async confirmPayment(paymentIntentId, transactionId) {
    const order = await OrderRepository.findOrderByPaymentIntentId(paymentIntentId);
    if (!order) {
      throw new AppError("Order not found for matching payment token", 404);
    }

    if (order.paymentDetails.paymentStatus === "Paid") {
      return order; // Already processed
    }

    // Release reserve stock counts upon successful payment
    for (const item of order.items) {
      await ProductVariant.findByIdAndUpdate(item.variant, {
        $inc: { reservedStock: -item.quantity }
      });
    }

    // Update payment metadata and order tracking
    order.paymentDetails.paymentStatus = "Paid";
    order.paymentDetails.transactionId = transactionId || order.paymentDetails.transactionId;
    order.status = "Processing";

    await OrderRepository.addTimelineEvent(order._id, {
      status: "Processing",
      description: "Payment confirmed. Order sent to processing warehouse."
    });

    await order.save();

    // Clear user's shopping cart
    await CartRepository.deleteCartByUserId(order.user._id);

    return order;
  }

  async updateOrderStatus(id, status, description, trackingArgs = {}) {
    const order = await OrderRepository.findOrderById(id);
    if (!order) throw new AppError("Order not found", 404);

    order.status = status;
    
    if (trackingArgs.trackingNumber) {
      if (!order.trackingDetails) order.trackingDetails = {};
      order.trackingDetails.trackingNumber = trackingArgs.trackingNumber;
    }
    if (trackingArgs.carrier) {
      if (!order.trackingDetails) order.trackingDetails = {};
      order.trackingDetails.carrier = trackingArgs.carrier;
    }
    
    let desc = description || `Status updated to ${status}`;
    if (status === "Shipped" && trackingArgs.trackingNumber) {
      desc += `. Tracking: ${trackingArgs.trackingNumber} via ${trackingArgs.carrier || 'carrier'}`;
    }

    await OrderRepository.addTimelineEvent(id, {
      status,
      description: desc
    });

    await order.save();
    return order;
  }
}

export default new OrderService();
