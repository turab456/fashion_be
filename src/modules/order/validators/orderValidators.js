import { body, param } from "express-validator";
import handleValidation from "../../../middlewares/validate.js";

export const validateCheckout = [
  body("shippingAddress")
    .notEmpty()
    .withMessage("Shipping address details are required")
    .isObject()
    .withMessage("Shipping address must be an address object"),
  body("shippingAddress.name")
    .trim()
    .notEmpty()
    .withMessage("Contact name is required in shipping details"),
  body("shippingAddress.street")
    .trim()
    .notEmpty()
    .withMessage("Street is required in shipping details"),
  body("shippingAddress.city")
    .trim()
    .notEmpty()
    .withMessage("City is required in shipping details"),
  body("shippingAddress.zip")
    .trim()
    .notEmpty()
    .withMessage("Zip code is required in shipping details"),
  body("shippingAddress.country")
    .trim()
    .notEmpty()
    .withMessage("Country code is required in shipping details"),
  body("shippingAddress.phone")
    .trim()
    .notEmpty()
    .withMessage("Phone is required in shipping details"),

  body("paymentGateway")
    .notEmpty()
    .withMessage("Payment gateway is required")
    .isIn(["Razorpay", "Stripe", "UPI", "Cards", "Wallet", "COD"])
    .withMessage("Payment gateway must be Razorpay, Stripe, UPI, Cards, Wallet, or COD"),

  body("couponCode")
    .optional()
    .trim()
    .isString(),

  handleValidation
];

export const validateUpdateStatus = [
  param("id")
    .isMongoId()
    .withMessage("Invalid Order ID parameter"),
  body("status")
    .notEmpty()
    .withMessage("Order status is required")
    .isIn(["Pending", "Processing", "Shipped", "Delivered", "Cancelled", "Returned"])
    .withMessage("Status must be Pending, Processing, Shipped, Delivered, Cancelled, or Returned"),
  body("description")
    .optional()
    .trim()
    .isString(),
  handleValidation
];

export default {
  validateCheckout,
  validateUpdateStatus
};
