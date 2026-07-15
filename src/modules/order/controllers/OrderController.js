import OrderService from "../services/OrderService.js";
import OrderRepository from "../repositories/OrderRepository.js";
import { sendResponse, catchAsync } from "../../../utils/response.js";
import AppError from "../../../utils/AppError.js";

export class OrderController {
  checkout = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const order = await OrderService.createCheckout(userId, req.body);
    return sendResponse(res, 201, "Order checked out successfully", order);
  });

  getMyOrders = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const { page, limit } = req.query;

    const data = await OrderRepository.findOrdersByUserId(userId, { page, limit });
    return sendResponse(res, 200, "Your orders retrieved successfully", data.items, data.pagination);
  });

  getOrderDetails = catchAsync(async (req, res) => {
    const { id } = req.params;
    const order = await OrderRepository.findOrderById(id);
    
    if (!order) throw new AppError("Order not found", 404);

    // Security: Only allow Super Admin or the Order Author to retrieve details
    if (req.user.role !== "super_admin" && order.user._id.toString() !== req.user.id) {
      throw new AppError("You do not have permission to view this order details", 403);
    }

    return sendResponse(res, 200, "Order invoice details retrieved", order);
  });

  // Admin analytical dashboards
  getAllOrdersAdmin = catchAsync(async (req, res) => {
    const { status, user, page, limit } = req.query;
    const filters = {};
    if (status) filters.status = status;
    if (user) filters.user = user;
 
    const data = await OrderRepository.findAllOrdersForAdmin(filters, { page, limit });
    return sendResponse(res, 200, "All orders retrieved successfully for admin", data.items, data.pagination);
  });

  updateStatus = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { status, description, trackingNumber, carrier } = req.body;

    const order = await OrderService.updateOrderStatus(id, status, description, { trackingNumber, carrier });
    return sendResponse(res, 200, `Order status updated to: ${status}`, order);
  });

  // Webhook Receiver (Stripe/Razorpay confirmations)
  paymentWebhook = catchAsync(async (req, res) => {
    const signature = req.headers["stripe-signature"] || req.headers["x-razorpay-signature"];
    
    // Secure verification logic stub
    if (!signature && process.env.NODE_ENV === "production") {
      throw new AppError("Missing payment security signature", 400);
    }

    const event = req.body;
    let paymentIntentId;
    let transactionId;

    // Resolve event signatures
    if (event.type === "payment_intent.succeeded") {
      paymentIntentId = event.data.object.id;
      transactionId = event.data.object.latest_charge || `tx_${crypto.randomBytes(8).toString("hex")}`;
    } else if (event.event === "payment.captured") {
      paymentIntentId = event.payload.payment.entity.order_id;
      transactionId = event.payload.payment.entity.id;
    }

    if (paymentIntentId) {
      await OrderService.confirmPayment(paymentIntentId, transactionId);
      return res.status(200).json({ received: true, status: "Payment captured successfully" });
    }

    return res.status(200).json({ received: true, status: "Event ignored" });
  });
}

export default new OrderController();
