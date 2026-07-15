import express from "express";
import CouponController from "../controllers/CouponController.js";
import { protect, restrictTo } from "../../../middlewares/auth.js";

const router = express.Router();

// Public validation endpoint (anyone can check if coupon is valid)
router.post("/validate", CouponController.validateCoupon);

// Admin-only management endpoints
router.use(protect, restrictTo("super_admin"));

router.route("/")
  .get(CouponController.getAllCoupons)
  .post(CouponController.createCoupon);

router.delete("/:id", CouponController.deleteCoupon);

export default router;
