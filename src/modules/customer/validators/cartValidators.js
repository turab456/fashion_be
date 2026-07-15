import { body } from "express-validator";
import handleValidation from "../../../middlewares/validate.js";

export const validateSyncCart = [
  body("items")
    .optional()
    .isArray()
    .withMessage("Items must be an array of objects"),
  body("items.*.variant")
    .notEmpty()
    .withMessage("Variant ID is required for each cart item")
    .isMongoId()
    .withMessage("Invalid Variant MongoDB ObjectId"),
  body("items.*.quantity")
    .notEmpty()
    .withMessage("Quantity is required for each cart item")
    .isInt({ min: 1 })
    .withMessage("Quantity must be a positive integer greater than or equal to 1"),
  handleValidation
];

export const validateAddCartItem = [
  body("variantId")
    .notEmpty()
    .withMessage("Variant ID is required")
    .isMongoId()
    .withMessage("Invalid Variant MongoDB ObjectId"),
  body("quantity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Quantity must be a positive integer"),
  handleValidation
];

export default {
  validateSyncCart,
  validateAddCartItem
};
