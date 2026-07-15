import mongoose from "mongoose";
import Review from "../models/Review.js";

export class ReviewRepository {
  async createReview(reviewData) {
    return await Review.create(reviewData);
  }

  async findReviewsByProductId(productId, options = {}) {
    const { page = 1, limit = 10 } = options;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Only return approved reviews to the public
    const query = { product: productId, status: "Approved", isDeleted: false };

    const count = await Review.countDocuments(query);
    const items = await Review.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("user", "name")
      .populate("replies.user", "name role");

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

  async findById(id) {
    return await Review.findById(id).populate("user").populate("product");
  }

  async updateReviewStatus(id, status) {
    return await Review.findByIdAndUpdate(id, { status }, { new: true });
  }

  async addReply(id, replyData) {
    return await Review.findByIdAndUpdate(
      id,
      { $push: { replies: replyData } },
      { new: true }
    ).populate("replies.user", "name role");
  }

  // Enforces verified purchase verification checks
  async checkUserPurchasedProduct(userId, productId) {
    try {
      // Dynamic lookup on Order model to avoid strict circular dependency compilation blocks
      const OrderModel = mongoose.model("Order");
      const hasPurchased = await OrderModel.findOne({
        user: userId,
        status: "Delivered",
        "items.productId": productId
      });
      return !!hasPurchased;
    } catch (error) {
      // Return false if Order collection is not compiled yet or error triggers
      return false;
    }
  }

  // Admin query list
  async findAllReviewsForAdmin(filter = {}, options = {}) {
    const { page = 1, limit = 10 } = options;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { ...filter, isDeleted: false };
    const count = await Review.countDocuments(query);
    const items = await Review.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("user", "name email")
      .populate("product", "name sku slug");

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

export default new ReviewRepository();
