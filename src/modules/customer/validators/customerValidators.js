import { body, param } from "express-validator";
import handleValidation from "../../../middlewares/validate.js";

export const validateUpdateProfile = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Name cannot exceed 100 characters"),
  body("phone")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Phone number cannot be empty"),
  handleValidation
];

export const validateAddress = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Address contact name is required"),
  body("street")
    .trim()
    .notEmpty()
    .withMessage("Street address is required"),
  body("city")
    .trim()
    .notEmpty()
    .withMessage("City is required"),
  body("state")
    .optional()
    .trim(),
  body("zip")
    .trim()
    .notEmpty()
    .withMessage("Zip/Postal code is required"),
  body("country")
    .trim()
    .notEmpty()
    .withMessage("Country code/name is required"),
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Contact phone number is required"),
  body("isDefault")
    .optional()
    .isBoolean()
    .withMessage("isDefault must be a boolean flag"),
  handleValidation
];

export const validateToggleWishlist = [
  body("productId")
    .notEmpty()
    .withMessage("Product ID is required")
    .isMongoId()
    .withMessage("Invalid Product MongoDB ObjectId"),
  handleValidation
];

export default {
  validateUpdateProfile,
  validateAddress,
  validateToggleWishlist
};
