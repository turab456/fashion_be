import express from "express";
import ReviewController from "../controllers/ReviewController.js";
import { validateCreateReview, validateModerateReview, validateReplyReview } from "../validators/reviewValidators.js";
import { protect, restrictTo } from "../../../middlewares/auth.js";

const router = express.Router();

/**
 * @openapi
 * /api/v1/reviews/product/{productId}:
 *   get:
 *     summary: Retrieve approved reviews for a product
 *     description: Returns a paginated list of Approved reviews for a given product ID.
 *     tags:
 *       - Reviews
 *     parameters:
 *       - name: productId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Product reviews retrieved successfully
 */
router.get("/product/:productId", ReviewController.getProductReviews);

// ====================================================
// PROTECTED APIS (Logged-in customers)
// ====================================================

/**
 * @openapi
 * /api/v1/reviews:
 *   post:
 *     summary: Write a product review
 *     description: Registers a user review for a product. Automatically checks order history for verified purchase badges.
 *     tags:
 *       - Reviews
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - rating
 *               - comment
 *             properties:
 *               productId:
 *                 type: string
 *                 example: 66928e48fc13ae30e4b8590c
 *               rating:
 *                 type: integer
 *                 example: 5
 *               comment:
 *                 type: string
 *                 example: Beautiful knit structure, highly recommend!
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["https://cloudinary.com/review_photo.jpg"]
 *     responses:
 *       201:
 *         description: Review submitted successfully (Pending approval)
 */
router.post("/", protect, validateCreateReview, ReviewController.createReview);

// ====================================================
// MODERATION APIS (Admin Only)
// ====================================================

/**
 * @openapi
 * /api/v1/reviews/admin:
 *   get:
 *     summary: List all reviews (Admin Only)
 *     description: Returns all reviews (Pending, Approved, Spam, Rejected) for admin moderation dashboard.
 *     tags:
 *       - Reviews
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: status
 *         in: query
 *         schema:
 *           type: string
 *           enum: [Pending, Approved, Spam, Rejected]
 *       - name: rating
 *         in: query
 *         schema:
 *           type: integer
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Reviews list retrieved successfully
 */
router.get("/admin", protect, restrictTo("super_admin"), ReviewController.getReviewsAdmin);

/**
 * @openapi
 * /api/v1/reviews/admin/{reviewId}/status:
 *   patch:
 *     summary: Moderate review status (Admin Only)
 *     description: Approves, rejects, or flags a customer review as spam.
 *     tags:
 *       - Reviews
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: reviewId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [Approved, Spam, Rejected]
 *                 example: Approved
 *     responses:
 *       200:
 *         description: Review status moderated successfully
 */
router.patch("/admin/:reviewId/status", protect, restrictTo("super_admin"), validateModerateReview, ReviewController.moderateReview);

/**
 * @openapi
 * /api/v1/reviews/admin/{reviewId}/reply:
 *   post:
 *     summary: Reply to a review (Admin Only)
 *     description: Adds a merchant/vendor response comment to a customer review.
 *     tags:
 *       - Reviews
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: reviewId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - comment
 *             properties:
 *               comment:
 *                 type: string
 *                 example: Thank you for the wonderful feedback!
 *     responses:
 *       200:
 *         description: Reply added successfully
 */
router.post("/admin/:reviewId/reply", protect, restrictTo("super_admin"), validateReplyReview, ReviewController.replyToReview);

export default router;
