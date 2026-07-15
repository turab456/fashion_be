import express from "express";
import MasterController from "../controllers/MasterController.js";
import { validateMasterType, validateMasterPayload } from "../validators/masterValidators.js";
import { protect, restrictTo } from "../../../middlewares/auth.js";

const router = express.Router();

const pluralizeMap = {
  brand: "brands",
  category: "categories",
  collection: "collections",
  season: "seasons",
  gender: "genders",
  occasion: "occasions",
  material: "materials",
  fabric: "fabrics",
  pattern: "patterns",
  fit: "fits",
  sleeve_type: "sleeve_types",
  neck_type: "neck_types",
  length: "lengths",
  color_family: "color_families",
  subcategory: "subcategories",
  color: "colors",
  size: "sizes",
  size_chart: "size_charts",
  tax: "taxes",
  shipping_zone: "shipping_zones",
  shipping_method: "shipping_methods"
};

router.param("masterType", (req, res, next, value) => {
  if (value && pluralizeMap[value]) {
    req.params.masterType = pluralizeMap[value];
  }
  next();
});

/**
 * @openapi
 * /api/v1/master/{masterType}:
 *   get:
 *     summary: Retrieve list of master lookup values
 *     description: Returns paginated and filtered lists for lookups (e.g. brands, categories, colors, sizes, tax rules, shipping methods).
 *     tags:
 *       - Master Data
 *     parameters:
 *       - name: masterType
 *         in: path
 *         required: true
 *         description: Plural registry name of the lookup type (e.g., brands, categories, colors)
 *         schema:
 *           type: string
 *           enum: [brands, categories, collections, seasons, genders, occasions, materials, fabrics, patterns, fits, sleeve_types, neck_types, lengths, color_families, subcategories, colors, sizes, size_charts, taxes, shipping_zones, shipping_methods]
 *       - name: q
 *         in: query
 *         required: false
 *         description: Search query matching the name of the master item (case-insensitive regex match)
 *         schema:
 *           type: string
 *       - name: status
 *         in: query
 *         required: false
 *         description: Filter items by status (Active / Inactive)
 *         schema:
 *           type: string
 *           enum: [Active, Inactive]
 *       - name: page
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Successful retrieval
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: brands lists retrieved successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     totalItems:
 *                       type: integer
 *                       example: 25
 *                     totalPages:
 *                       type: integer
 *                       example: 3
 *       404:
 *         description: Master lookup category type invalid
 * 
 *   post:
 *     summary: Create a master lookup record (Admin Only)
 *     description: Creates an entry in the specified lookup collection. Requires Super Admin privileges.
 *     tags:
 *       - Master Data
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: masterType
 *         in: path
 *         required: true
 *         description: Plural registry name of the lookup type (e.g. brands, categories, colors)
 *         schema:
 *           type: string
 *           enum: [brands, categories, collections, seasons, genders, occasions, materials, fabrics, patterns, fits, sleeve_types, neck_types, lengths, color_families, subcategories, colors, sizes, size_charts, taxes, shipping_zones, shipping_methods]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Title/Name of the lookup record
 *                 example: Cashmere Blend
 *               description:
 *                 type: string
 *                 example: Soft premium cashmere knit blend.
 *               hex:
 *                 type: string
 *                 description: Required ONLY for colors (HEX color string)
 *                 example: "#8A2BE2"
 *               colorFamily:
 *                 type: string
 *                 description: Required ONLY for colors (ColorFamily Mongoose ObjectId)
 *                 example: 66928e48fc13ae30e4b8590d
 *               category:
 *                 type: string
 *                 description: Required ONLY for subcategories & size_charts (Category Mongoose ObjectId)
 *                 example: 66928e48fc13ae30e4b8590c
 *               rate:
 *                 type: number
 *                 description: Required ONLY for taxes (GST percentage float)
 *                 example: 12.5
 *     responses:
 *       201:
 *         description: Master entry created successfully
 *       400:
 *         description: Validation failed or record name already exists
 *       401:
 *         description: Authentication expired
 *       403:
 *         description: Unauthorized role permissions
 */
router.get("/:masterType", validateMasterType, MasterController.getAll);

/**
 * @openapi
 * /api/v1/master/{masterType}/{id}:
 *   get:
 *     summary: Retrieve single lookup item by ID
 *     description: Returns detailed fields of the specified lookup item.
 *     tags:
 *       - Master Data
 *     parameters:
 *       - name: masterType
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: id
 *         in: path
 *         required: true
 *         description: MongoDB ObjectId of the target item
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful retrieval
 *       404:
 *         description: Record not found
 * 
 *   put:
 *     summary: Update master lookup record (Admin Only)
 *     description: Modifies details of an existing master lookup record. Requires Super Admin credentials.
 *     tags:
 *       - Master Data
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: masterType
 *         in: path
 *         required: true
 *         schema:
 *           type: string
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
 *             properties:
 *               name:
 *                 type: string
 *                 example: Modified Name
 *               description:
 *                 type: string
 *                 example: Updated details.
 *     responses:
 *       200:
 *         description: Master record updated successfully
 *       400:
 *         description: Validation failed or update duplicates active names
 *       401:
 *         description: Authentication expired
 *       403:
 *         description: Unauthorized role
 *       404:
 *         description: Record not found
 * 
 *   delete:
 *     summary: Soft-delete lookup record (Admin Only)
 *     description: Marks the isDeleted attribute as true and records timestamps. Enforces referential foreign key blocks.
 *     tags:
 *       - Master Data
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: masterType
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Master record soft-deleted successfully
 *       400:
 *         description: Deletion blocked due to active linked dependencies
 *       401:
 *         description: Authentication expired
 *       403:
 *         description: Unauthorized
 *       404:
 *         description: Record not found
 */
router.get("/:masterType/:id", validateMasterType, MasterController.getById);

// Protected Write APIs (Restricted to super_admin)
router.post(
  "/:masterType",
  protect,
  restrictTo("super_admin"),
  validateMasterType,
  validateMasterPayload,
  MasterController.create
);

router.put(
  "/:masterType/:id",
  protect,
  restrictTo("super_admin"),
  validateMasterType,
  validateMasterPayload,
  MasterController.update
);

router.delete(
  "/:masterType/:id",
  protect,
  restrictTo("super_admin"),
  validateMasterType,
  MasterController.delete
);

export default router;
