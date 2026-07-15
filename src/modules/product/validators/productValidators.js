import { body, param } from "express-validator";
import handleValidation from "../../../middlewares/validate.js";

export const validateCreateProduct = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Product name is required")
    .isLength({ max: 200 })
    .withMessage("Product name cannot exceed 200 characters"),
  body("sku")
    .trim()
    .notEmpty()
    .withMessage("Base SKU is required"),
  body("brand")
    .notEmpty()
    .withMessage("Brand reference ID is required")
    .isMongoId()
    .withMessage("Invalid Brand MongoDB ObjectId"),
  body("category")
    .notEmpty()
    .withMessage("Category reference ID is required")
    .isMongoId()
    .withMessage("Invalid Category MongoDB ObjectId"),
  body("subcategory")
    .notEmpty()
    .withMessage("Subcategory reference ID is required")
    .isMongoId()
    .withMessage("Invalid Subcategory MongoDB ObjectId"),
  body("description")
    .notEmpty()
    .withMessage("Product description is required"),
  body("images")
    .isArray({ min: 1 })
    .withMessage("At least one product showcase image is required"),
  handleValidation
];

export const validateCreateVariant = [
  body("color")
    .notEmpty()
    .withMessage("Color reference ID is required")
    .isMongoId()
    .withMessage("Invalid Color MongoDB ObjectId"),
  body("size")
    .notEmpty()
    .withMessage("Size reference ID is required")
    .isMongoId()
    .withMessage("Invalid Size MongoDB ObjectId"),
  body("prices.mrp")
    .notEmpty()
    .withMessage("Maximum Retail Price (MRP) is required")
    .isFloat({ min: 0 })
    .withMessage("MRP must be a non-negative float"),
  body("prices.sellingPrice")
    .notEmpty()
    .withMessage("Selling Price is required")
    .isFloat({ min: 0 })
    .withMessage("Selling Price must be a non-negative float"),
  body("prices.costPrice")
    .notEmpty()
    .withMessage("Cost Price is required")
    .isFloat({ min: 0 })
    .withMessage("Cost Price must be a non-negative float"),
  body("stock")
    .notEmpty()
    .withMessage("Initial stock level is required")
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer"),
  body("weight")
    .notEmpty()
    .withMessage("Product weight is required (in grams)")
    .isFloat({ min: 0 })
    .withMessage("Weight must be a positive float"),
  body("images")
    .isArray({ min: 1 })
    .withMessage("At least one variant detail image is required"),
  handleValidation
];

export const validateUpdateProduct = [
  param("id")
    .isMongoId()
    .withMessage("Invalid Product ID parameter"),
  body("name")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("Product name cannot exceed 200 characters"),
  body("brand")
    .optional()
    .isMongoId()
    .withMessage("Invalid Brand ID format"),
  body("category")
    .optional()
    .isMongoId()
    .withMessage("Invalid Category ID format"),
  body("subcategory")
    .optional()
    .isMongoId()
    .withMessage("Invalid Subcategory ID format"),
  handleValidation
];

export const validateUpdateVariant = [
  param("variantId")
    .isMongoId()
    .withMessage("Invalid Variant ID parameter"),
  body("prices.mrp")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("MRP must be a non-negative float"),
  body("prices.sellingPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Selling Price must be a non-negative float"),
  body("stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Stock must be a non-negative integer"),
  handleValidation
];

export default {
  validateCreateProduct,
  validateCreateVariant,
  validateUpdateProduct,
  validateUpdateVariant
};
