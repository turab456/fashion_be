import ReviewService from "../services/ReviewService.js";
import { sendResponse, catchAsync } from "../../../utils/response.js";

export class ReviewController {
  createReview = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const review = await ReviewService.createReview(userId, req.body);
    return sendResponse(res, 201, "Review submitted successfully. Pending administrator approval.", review);
  });

  getProductReviews = catchAsync(async (req, res) => {
    const { productId } = req.params;
    const { page, limit } = req.query;

    const data = await ReviewService.getReviewsForProduct(productId, { page, limit });
    return sendResponse(res, 200, "Product reviews retrieved successfully", data.items, data.pagination);
  });

  // Admin moderation endpoints
  getReviewsAdmin = catchAsync(async (req, res) => {
    const { status, rating, page, limit } = req.query;
    
    const filters = {};
    if (status) filters.status = status;
    if (rating) filters.rating = parseInt(rating);

    const data = await ReviewService.getReviewsForAdmin(filters, { page, limit });
    return sendResponse(res, 200, "All reviews retrieved for administration", data.items, data.pagination);
  });

  moderateReview = catchAsync(async (req, res) => {
    const { reviewId } = req.params;
    const { status } = req.body;

    const review = await ReviewService.moderateReview(reviewId, status);
    return sendResponse(res, 200, `Review status updated to: ${status}`, review);
  });

  replyToReview = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const { reviewId } = req.params;
    const { comment } = req.body;

    const review = await ReviewService.replyToReview(reviewId, userId, comment);
    return sendResponse(res, 200, "Reply added to review", review);
  });
}

export default new ReviewController();
