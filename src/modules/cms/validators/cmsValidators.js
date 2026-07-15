import { body, param } from "express-validator";
import handleValidation from "../../../middlewares/validate.js";

export const validateConfigureHomepage = [
  param("sectionKey")
    .trim()
    .notEmpty()
    .withMessage("Homepage Section key parameter is required"),
  body("isEnabled")
    .optional()
    .isBoolean()
    .withMessage("isEnabled must be a boolean value"),
  body("sortOrder")
    .optional()
    .isInt()
    .withMessage("sortOrder must be an integer"),
  handleValidation
];

export const validateCreateBanner = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Banner name is required"),
  body("position")
    .notEmpty()
    .withMessage("Banner position is required")
    .isIn(["Hero", "Collection", "Category", "Offer", "Festival", "Popup"])
    .withMessage("Invalid banner position"),
  body("desktopImage")
    .notEmpty()
    .withMessage("Desktop image URL is required"),
  body("priority")
    .optional()
    .isInt()
    .withMessage("Priority must be an integer"),
  handleValidation
];

export const validateCreateFAQ = [
  body("question")
    .trim()
    .notEmpty()
    .withMessage("Question is required"),
  body("answer")
    .trim()
    .notEmpty()
    .withMessage("Answer is required"),
  body("category")
    .optional()
    .isIn(["General", "Shipping", "Refunds", "Sizing"])
    .withMessage("Invalid FAQ category"),
  handleValidation
];

export const validateCreatePage = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Page title is required")
    .isLength({ max: 150 })
    .withMessage("Title cannot exceed 150 characters"),
  body("content")
    .notEmpty()
    .withMessage("Page rich content is required"),
  handleValidation
];

export default {
  validateConfigureHomepage,
  validateCreateBanner,
  validateCreateFAQ,
  validateCreatePage
};
