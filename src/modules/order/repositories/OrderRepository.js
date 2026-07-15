import Order from "../models/Order.js";

export class OrderRepository {
  async createOrder(orderData) {
    return await Order.create(orderData);
  }

  async findOrderById(id) {
    return await Order.findById(id)
      .populate("user", "name email")
      .populate("items.product");
  }

  async findOrderByOrderId(orderId) {
    return await Order.findOne({ orderId })
      .populate("user", "name email")
      .populate("items.product");
  }

  async findOrderByPaymentIntentId(paymentIntentId) {
    return await Order.findOne({ "paymentDetails.paymentIntentId": paymentIntentId })
      .populate("user", "name email")
      .populate("items.product");
  }

  async findOrdersByUserId(userId, options = {}) {
    const { page = 1, limit = 10 } = options;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { user: userId, isDeleted: false };
    const count = await Order.countDocuments(query);
    const items = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("items.product");

    return {
      items,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalItems: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  async updateOrderDetails(id, updatePayload) {
    return await Order.findByIdAndUpdate(id, { $set: updatePayload }, { new: true });
  }

  async addTimelineEvent(id, eventData) {
    return await Order.findByIdAndUpdate(
      id,
      { $push: { timeline: eventData } },
      { new: true }
    );
  }

  // Admin analytical query
  async findAllOrdersForAdmin(filter = {}, options = {}) {
    const { page = 1, limit = 10 } = options;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { ...filter, isDeleted: false };
    const count = await Order.countDocuments(query);
    const items = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("user", "name email")
      .populate({
        path: "items.product",
        populate: { path: "category" }
      });

    return {
      items,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalItems: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  }
}

export default new OrderRepository();
