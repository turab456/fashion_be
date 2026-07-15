import express from "express";
import CartController from "../controllers/CartController.js";
import { validateSyncCart, validateAddCartItem } from "../validators/cartValidators.js";
import { protect } from "../../../middlewares/auth.js";

const router = express.Router();

// Guard all cart routes with JWT protection
router.use(protect);

/**
 * @openapi
 * /api/v1/cart:
 *   get:
 *     summary: Retrieve active shopping cart
 *     description: Returns the user's cart including variants, colors, sizes, pricing, and stock status.
 *     tags:
 *       - Cart
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart details retrieved successfully
 * 
 *   post:
 *     summary: Add item to cart
 *     description: Adds a product variant to the customer's cart, adjusting quantities inside active stock limits.
 *     tags:
 *       - Cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - variantId
 *             properties:
 *               variantId:
 *                 type: string
 *                 example: 66928e48fc13ae30e4b8590f
 *               quantity:
 *                 type: integer
 *                 default: 1
 *                 example: 1
 *     responses:
 *       200:
 *         description: Item added to cart
 */
router.route("/")
  .get(CartController.getCart)
  .post(validateAddCartItem, CartController.addItem);

/**
 * @openapi
 * /api/v1/cart/sync:
 *   post:
 *     summary: Synchronize local cart with database
 *     description: Replaces or merges guest local storage cart items into the persistent database cart upon user login.
 *     tags:
 *       - Cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     variant:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Cart synchronized successfully
 */
router.post("/sync", validateSyncCart, CartController.syncCart);

/**
 * @openapi
 * /api/v1/cart/{variantId}:
 *   delete:
 *     summary: Remove item from cart
 *     description: Deletes a product variant item from the customer's cart.
 *     tags:
 *       - Cart
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: variantId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item removed from cart successfully
 */
router.delete("/:variantId", CartController.removeItem);

export default router;
