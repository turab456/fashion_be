import express from "express";
import ProductController from "../controllers/ProductController.js";
import {
  validateCreateProduct,
  validateCreateVariant,
  validateUpdateProduct,
  validateUpdateVariant
} from "../validators/productValidators.js";
import { protect, restrictTo } from "../../../middlewares/auth.js";

const router = express.Router();

/**
 * @openapi
 * /api/v1/products:
 *   get:
 *     summary: Query public product catalog
 *     description: Returns a paginated list of active products matching custom filters (colors, sizes, price ranges, brand, collection, and dynamic attributes).
 *     tags:
 *       - Products
 *     parameters:
 *       - name: category
 *         in: query
 *         schema:
 *           type: string
 *       - name: subcategory
 *         in: query
 *         schema:
 *           type: string
 *       - name: brand
 *         in: query
 *         schema:
 *           type: string
 *       - name: minPrice
 *         in: query
 *         schema:
 *           type: number
 *       - name: maxPrice
 *         in: query
 *         schema:
 *           type: number
 *       - name: colors
 *         in: query
 *         description: Comma-separated list of Color IDs
 *         schema:
 *           type: string
 *       - name: sizes
 *         in: query
 *         description: Comma-separated list of Size IDs
 *         schema:
 *           type: string
 *       - name: attrs
 *         in: query
 *         description: Comma-separated dynamic attribute keys and values (e.g., Transparency:Opaque,Stretch:Rigid)
 *         schema:
 *           type: string
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 12
 *       - name: sort
 *         in: query
 *         schema:
 *           type: string
 *           enum: [newest, price-low, price-high, popularity]
 *           default: newest
 *     responses:
 *       200:
 *         description: Catalog retrieved successfully
 */
router.get("/", ProductController.getCatalog);

/**
 * @openapi
 * /api/v1/products/slug/{slug}:
 *   get:
 *     summary: Retrieve product detail by slug
 *     description: Returns complete details of a single product including all its active variants and dynamic attributes.
 *     tags:
 *       - Products
 *     parameters:
 *       - name: slug
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product details retrieved successfully
 *       404:
 *         description: Product not found
 */
router.get("/slug/:slug", ProductController.getProductBySlug);

/**
 * @openapi
 * /api/v1/products/{id}:
 *   get:
 *     summary: Retrieve product detail by ID
 *     tags:
 *       - Products
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product details retrieved successfully
 *       404:
 *         description: Product not found
 */
router.get("/:id", ProductController.getProductById);

// ====================================================
// PROTECTED APIS (Admin Only)
// ====================================================

/**
 * @openapi
 * /api/v1/products:
 *   post:
 *     summary: Create a base product (Admin Only)
 *     description: Registers a new base product and saves category dynamic attributes. Requires Super Admin permissions.
 *     tags:
 *       - Products
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - sku
 *               - brand
 *               - category
 *               - subcategory
 *               - description
 *               - images
 *             properties:
 *               name:
 *                 type: string
 *                 example: Cashmere Oversized Sweater
 *               sku:
 *                 type: string
 *                 example: CSR-KNIT-01
 *               brand:
 *                 type: string
 *                 description: Brand ID
 *                 example: 66928e48fc13ae30e4b8590d
 *               category:
 *                 type: string
 *                 description: Category ID
 *                 example: 66928e48fc13ae30e4b8590c
 *               subcategory:
 *                 type: string
 *                 description: Subcategory ID
 *                 example: 66928e48fc13ae30e4b8590b
 *               description:
 *                 type: string
 *                 example: Premium hand-knitted organic cashmere sweater.
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["https://cloudinary.com/sweater_front.png"]
 *               attributes:
 *                 type: object
 *                 description: Map of dynamic attributes
 *                 example: { "Stretch": "Rigid", "Transparency": "Opaque" }
 *     responses:
 *       201:
 *         description: Product created successfully
 */
router.post("/", protect, restrictTo("super_admin"), validateCreateProduct, ProductController.createProduct);

/**
 * @openapi
 * /api/v1/products/{productId}/variants:
 *   post:
 *     summary: Add product variant (Admin Only)
 *     description: Attaches a variant (defined by color, size, price, and stock) to an existing product.
 *     tags:
 *       - Products
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: productId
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
 *               - color
 *               - size
 *               - prices
 *               - stock
 *               - weight
 *               - images
 *             properties:
 *               color:
 *                 type: string
 *                 description: Color ID
 *                 example: 66928e48fc13ae30e4b8590a
 *               size:
 *                 type: string
 *                 description: Size ID
 *                 example: 66928e48fc13ae30e4b85909
 *               prices:
 *                 type: object
 *                 properties:
 *                   mrp:
 *                     type: number
 *                     example: 390
 *                   sellingPrice:
 *                     type: number
 *                     example: 340
 *                   costPrice:
 *                     type: number
 *                     example: 120
 *               stock:
 *                 type: integer
 *                 example: 50
 *               weight:
 *                 type: number
 *                 description: Weight in grams
 *                 example: 450
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["https://cloudinary.com/sweater_blue_front.png"]
 *     responses:
 *       201:
 *         description: Variant created successfully
 */
router.post("/:productId/variants", protect, restrictTo("super_admin"), validateCreateVariant, ProductController.createVariant);

/**
 * @openapi
 * /api/v1/products/{id}:
 *   put:
 *     summary: Update base product (Admin Only)
 *     tags:
 *       - Products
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
 *     responses:
 *       200:
 *         description: Product updated successfully
 */
router.put("/:id", protect, restrictTo("super_admin"), validateUpdateProduct, ProductController.updateProduct);

/**
 * @openapi
 * /api/v1/products/{id}:
 *   delete:
 *     summary: Delete product (Admin Only)
 *     description: Soft-deletes the product and cascading variants.
 *     tags:
 *       - Products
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
 *         description: Product deleted successfully
 */
router.delete("/:id", protect, restrictTo("super_admin"), ProductController.deleteProduct);

/**
 * @openapi
 * /api/v1/products/variants/{variantId}:
 *   put:
 *     summary: Update variant (Admin Only)
 *     tags:
 *       - Products
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: variantId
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
 *     responses:
 *       200:
 *         description: Variant updated successfully
 */
router.put("/variants/:variantId", protect, restrictTo("super_admin"), validateUpdateVariant, ProductController.updateVariant);

/**
 * @openapi
 * /api/v1/products/variants/{variantId}:
 *   delete:
 *     summary: Delete variant (Admin Only)
 *     tags:
 *       - Products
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
 *         description: Variant deleted successfully
 */
router.delete("/variants/:variantId", protect, restrictTo("super_admin"), ProductController.deleteVariant);

// Image Upload API (Base64)
router.post("/upload", protect, restrictTo("super_admin"), ProductController.uploadImage);

export default router;
