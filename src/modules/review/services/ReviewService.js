import ReviewRepository from "../repositories/ReviewRepository.js";
import ProductRepository from "../../product/repositories/ProductRepository.js";
import AppError from "../../../utils/AppError.js";

export class ReviewService {
  async createReview(userId, reviewData) {
    const { productId, rating, comment, images } = reviewData;

    // 1. Verify target product exists and is active
    const product = await ProductRepository.findProductById(productId);
    if (!product || product.status !== "Active") {
      throw new AppError("Target product not found or is currently inactive", 404);
    }

    // 2. Validate double reviews
    const existingReview = await ReviewRepository.findAllReviewsForAdmin({
      product: productId,
      user: userId
    }, { limit: 1 });

    if (existingReview.items.length > 0) {
      throw new AppError("You have already reviewed this product. Multiple reviews are not allowed.", 400);
    }

    // 3. Match user purchase order history (verified purchase matching)
    const isVerifiedPurchase = await ReviewRepository.checkUserPurchasedProduct(userId, productId);

    return await ReviewRepository.createReview({
      product: productId,
      user: userId,
      rating,
      comment,
      images: images || [],
      isVerifiedPurchase,
      status: "Pending" // Require admin approval by default
    });
  }

  async getReviewsForProduct(productId, options) {
    // Verify target product exists
    const product = await ProductRepository.findProductById(productId);
    if (!product) throw new AppError("Product not found", 404);

    return await ReviewRepository.findReviewsByProductId(productId, options);
  }

  async getReviewsForAdmin(filters, options) {
    return await ReviewRepository.findAllReviewsForAdmin(filters, options);
  }

  async moderateReview(reviewId, status) {
    const validStatuses = ["Approved", "Spam", "Rejected"];
    if (!validStatuses.includes(status)) {
      throw new AppError("Invalid moderation status provided", 400);
    }

    const review = await ReviewRepository.findById(reviewId);
    if (!review) throw new AppError("Review not found", 404);

    return await ReviewRepository.updateReviewStatus(reviewId, status);
  }

  async replyToReview(reviewId, userId, comment) {
    const review = await ReviewRepository.findById(reviewId);
    if (!review) throw new AppError("Review not found", 404);

    return await ReviewRepository.addReply(reviewId, {
      user: userId,
      comment
    });
  }
}

export default new ReviewService();
