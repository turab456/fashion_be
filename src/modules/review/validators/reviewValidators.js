import { body, param } from "express-validator";
import handleValidation from "../../../middlewares/validate.js";

export const validateCreateReview = [
  body("productId")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid Product MongoDB ObjectId"),
  body("rating")
    .notEmpty()
    .withMessage("Rating value is required")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be an integer between 1 and 5"),
  body("comment")
    .trim()
    .notEmpty()
    .withMessage("Review comment is required")
    .isLength({ max: 1000 })
    .withMessage("Comment cannot exceed 1000 characters"),
  body("images")
    .optional()
    .isArray()
    .withMessage("Images must be an array of image strings"),
  handleValidation
];

export const validateModerateReview = [
  param("reviewId")
    .isMongoId()
    .withMessage("Invalid Review ID parameter"),
  body("status")
    .notEmpty()
    .withMessage("Moderation status is required")
    .isIn(["Approved", "Spam", "Rejected"])
    .withMessage("Status must be Approved, Spam, or Rejected"),
  handleValidation
];

export const validateReplyReview = [
  param("reviewId")
    .isMongoId()
    .withMessage("Invalid Review ID parameter"),
  body("comment")
    .trim()
    .notEmpty()
    .withMessage("Reply comment is required")
    .isLength({ max: 500 })
    .withMessage("Reply cannot exceed 500 characters"),
  handleValidation
];

export default {
  validateCreateReview,
  validateModerateReview,
  validateReplyReview
};
