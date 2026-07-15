import { Coupon } from "../models/Coupon.js";
import { sendResponse, catchAsync } from "../../../utils/response.js";
import AppError from "../../../utils/AppError.js";

export class CouponController {
  createCoupon = catchAsync(async (req, res) => {
    const { code, discountType, discountValue, minOrderAmount, expiryDate } = req.body;
    
    // Check if code already exists
    const existing = await Coupon.findOne({ code: code.toUpperCase() });
    if (existing) {
      throw new AppError("Coupon code already exists", 400);
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      minOrderAmount,
      expiryDate
    });

    return sendResponse(res, 201, "Coupon created successfully", coupon);
  });

  getAllCoupons = catchAsync(async (req, res) => {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    return sendResponse(res, 200, "Coupons retrieved successfully", coupons);
  });

  deleteCoupon = catchAsync(async (req, res) => {
    const { id } = req.params;
    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) {
      throw new AppError("Coupon not found", 404);
    }
    return sendResponse(res, 200, "Coupon deleted successfully", coupon);
  });

  validateCoupon = catchAsync(async (req, res) => {
    const { code, subtotal } = req.body;
    if (!code) throw new AppError("Coupon code is required", 400);

    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon) {
      throw new AppError("Invalid or inactive coupon code", 400);
    }

    // Check expiry
    const now = new Date();
    if (coupon.expiryDate && new Date(coupon.expiryDate) < now) {
      throw new AppError("This coupon code has expired", 400);
    }

    // Check min order subtotal
    if (subtotal !== undefined && subtotal < coupon.minOrderAmount) {
      throw new AppError(`Minimum order amount of $${coupon.minOrderAmount} is required for this coupon`, 400);
    }

    // Calculate discount amount
    let discountAmount = 0;
    const orderTotal = Number(subtotal) || 0;
    if (coupon.discountType === "percentage") {
      discountAmount = parseFloat((orderTotal * (coupon.discountValue / 100)).toFixed(2));
    } else {
      discountAmount = Math.min(coupon.discountValue, orderTotal);
    }

    return sendResponse(res, 200, "Coupon validated successfully", {
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount
    });
  });
}

export default new CouponController();
