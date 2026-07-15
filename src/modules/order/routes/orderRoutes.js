import express from "express";
import OrderController from "../controllers/OrderController.js";
import { validateCheckout, validateUpdateStatus } from "../validators/orderValidators.js";
import { protect, restrictTo } from "../../../middlewares/auth.js";

const router = express.Router();

// Public Webhook route (Must remain unshielded by JWT middleware)
/**
 * @openapi
 * /api/v1/orders/webhook:
 *   post:
 *     summary: Payment gateway webhook endpoint
 *     description: Public webhook capturing payment callbacks from Stripe (payment_intent.succeeded) or Razorpay (payment.captured) to secure transactions.
 *     tags:
 *       - Orders
 *     responses:
 *       200:
 *         description: Event processed
 */
router.post("/webhook", OrderController.paymentWebhook);

// Protected routes (Require JWT access token validation)
router.use(protect);

/**
 * @openapi
 * /api/v1/orders/checkout:
 *   post:
 *     summary: Initiate checkout order creation
 *     description: Resolves current user's active cart items, runs pricing tax rules, holds reserve stock levels, and generates checkout invoices.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - shippingAddress
 *               - paymentGateway
 *             properties:
 *               shippingAddress:
 *                 type: object
 *                 properties:
 *                   name:
 *                     type: string
 *                     example: Jane Smith
 *                   street:
 *                     type: string
 *                     example: 104 Fashion St
 *                   city:
 *                     type: string
 *                     example: New York
 *                   zip:
 *                     type: string
 *                     example: "10012"
 *                   country:
 *                     type: string
 *                     example: "US"
 *                   phone:
 *                     type: string
 *                     example: "555-0143"
 *               paymentGateway:
 *                 type: string
 *                 enum: [Razorpay, Stripe, UPI, Cards, Wallet, COD]
 *                 example: Stripe
 *               couponCode:
 *                 type: string
 *                 example: AURA10
 *     responses:
 *       211:
 *         description: Checkout created successfully
 */
router.post("/checkout", validateCheckout, OrderController.checkout);

/**
 * @openapi
 * /api/v1/orders/my-orders:
 *   get:
 *     summary: List customer orders history
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Orders list retrieved
 */
router.get("/my-orders", OrderController.getMyOrders);

/**
 * @openapi
 * /api/v1/orders/{id}:
 *   get:
 *     summary: Retrieve single order invoice details
 *     description: Only permits the order author or Super Admin access.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Invoice details retrieved successfully
 */
router.get("/:id", OrderController.getOrderDetails);

// ====================================================
// ADMIN ONLY APIS
// ====================================================

/**
 * @openapi
 * /api/v1/orders/admin/all:
 *   get:
 *     summary: List all store orders (Admin Only)
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: status
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Orders list retrieved
 */
router.get("/admin/all", restrictTo("super_admin"), OrderController.getAllOrdersAdmin);

/**
 * @openapi
 * /api/v1/orders/admin/{id}/status:
 *   patch:
 *     summary: Update order status & timeline (Admin Only)
 *     description: Shifting order states (e.g., Shipped, Delivered) and inserting narrative details on order tracking timelines.
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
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
 *                 enum: [Processing, Shipped, Delivered, Cancelled, Returned]
 *                 example: Shipped
 *               description:
 *                 type: string
 *                 example: Package dispatched via FedEx. Tracking ID #10294.
 *     responses:
 *       200:
 *         description: Status updated successfully
 */
router.patch("/admin/:id/status", restrictTo("super_admin"), validateUpdateStatus, OrderController.updateStatus);

export default router;
