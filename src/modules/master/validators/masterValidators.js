import { param, body } from "express-validator";
import { masterRegistry } from "../helpers/masterRegistry.js";
import handleValidation from "../../../middlewares/validate.js";
import AppError from "../../../utils/AppError.js";

// Check if route masterType parameter is supported in our database models registry
export const validateMasterType = [
  param("masterType")
    .custom((value) => {
      if (!masterRegistry[value]) {
        throw new AppError(`Master category type '${value}' is invalid or not registered`, 404);
      }
      return true;
    }),
  handleValidation
];

// Reusable validator chain to enforce schemas dynamically
export const validateMasterPayload = [
  // Validate standard name field required by most schemas
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 100 })
    .withMessage("Name cannot exceed 100 characters"),

  // Conditional: Validate Subcategory Category relation
  body("category")
    .if((value, { req }) => req.params.masterType === "subcategories")
    .notEmpty()
    .withMessage("Parent category ID is required")
    .isMongoId()
    .withMessage("Invalid Category MongoDB ObjectId"),

  // Conditional: Validate Color custom hex codes and Families
  body("hex")
    .if((value, { req }) => req.params.masterType === "colors")
    .notEmpty()
    .withMessage("HEX code is required for colors")
    .isHexColor()
    .withMessage("HEX code must be a valid hex color string (e.g. #FFFFFF)"),
  body("colorFamily")
    .if((value, { req }) => req.params.masterType === "colors")
    .notEmpty()
    .withMessage("Color Family reference is required")
    .isMongoId()
    .withMessage("Invalid Color Family MongoDB ObjectId"),

  // Conditional: Validate Tax rates
  body("rate")
    .if((value, { req }) => req.params.masterType === "taxes")
    .notEmpty()
    .withMessage("Tax rate percentage is required")
    .isFloat({ min: 0, max: 100 })
    .withMessage("Tax rate must be a percentage float between 0 and 100"),

  // Conditional: Validate ShippingZone country values
  body("countries")
    .if((value, { req }) => req.params.masterType === "shipping_zones")
    .isArray({ min: 1 })
    .withMessage("Countries list must be an array of ISO strings containing at least one country code"),

  // Conditional: Validate ShippingMethod pricing and zones
  body("zone")
    .if((value, { req }) => req.params.masterType === "shipping_methods")
    .notEmpty()
    .withMessage("Shipping zone ID is required")
    .isMongoId()
    .withMessage("Invalid Shipping Zone MongoDB ObjectId"),
  body("price")
    .if((value, { req }) => req.params.masterType === "shipping_methods")
    .notEmpty()
    .withMessage("Price is required")
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive float"),
  body("minDays")
    .if((value, { req }) => req.params.masterType === "shipping_methods")
    .isInt({ min: 0 })
    .withMessage("Minimum transit days must be a non-negative integer"),
  body("maxDays")
    .if((value, { req }) => req.params.masterType === "shipping_methods")
    .isInt({ min: 0 })
    .withMessage("Maximum transit days must be a non-negative integer"),

  handleValidation
];

export default {
  validateMasterType,
  validateMasterPayload
};
