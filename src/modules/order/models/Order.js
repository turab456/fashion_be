import mongoose from "mongoose";

const { Schema } = mongoose;

const OrderItemSchema = new Schema({
  product: {
    type: Schema.Types.ObjectId,
    ref: "Product",
    required: true
  },
  variant: {
    type: Schema.Types.ObjectId,
    ref: "ProductVariant",
    required: true
  },
  name: { type: String, required: true },
  sku: { type: String, required: true },
  color: { type: String, required: true },
  size: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true }
});

const AddressSnapshotSchema = new Schema({
  name: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String },
  zip: { type: String, required: true },
  country: { type: String, required: true },
  phone: { type: String, required: true }
});

const OrderTimelineSchema = new Schema({
  status: { type: String, required: true },
  description: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const OrderSchema = new Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true // e.g., AURA-2026-10293
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    items: [OrderItemSchema],
    shippingAddress: AddressSnapshotSchema,
    billingAddress: AddressSnapshotSchema,
    pricing: {
      subtotal: { type: Number, required: true },
      taxAmount: { type: Number, required: true, default: 0 },
      shippingCharge: { type: Number, required: true, default: 0 },
      discountAmount: { type: Number, required: true, default: 0 },
      total: { type: Number, required: true }
    },
    couponCode: {
      type: String,
      default: null
    },
    paymentDetails: {
      gateway: {
        type: String,
        enum: ["Razorpay", "Stripe", "UPI", "Cards", "Wallet", "COD"],
        required: true
      },
      paymentStatus: {
        type: String,
        enum: ["Pending", "Paid", "Failed", "Refunded"],
        default: "Pending"
      },
      transactionId: {
        type: String,
        default: null
      },
      paymentIntentId: {
        type: String, // Stripe client secret key / payment intent key
        default: null
      },
      refundId: {
        type: String,
        default: null
      }
    },
    status: {
      type: String,
      enum: ["Pending", "Processing", "Packed", "Shipped", "Delivered", "Cancelled", "Returned", "ExchangePending"],
      default: "Pending",
      index: true
    },
    trackingDetails: {
      trackingNumber: { type: String, default: null },
      carrier: { type: String, default: null },
      expectedDelivery: { type: Date, default: null }
    },
    timeline: [OrderTimelineSchema],
    isDeleted: {
      type: Boolean,
      default: false
    },
    deletedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Soft delete pre-filter hook
OrderSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

export const Order = mongoose.model("Order", OrderSchema);
export default Order;
