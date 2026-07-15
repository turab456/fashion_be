import express from "express";
import CustomerController from "../controllers/CustomerController.js";
import { validateUpdateProfile, validateAddress, validateToggleWishlist } from "../validators/customerValidators.js";
import { protect, restrictTo } from "../../../middlewares/auth.js";

const router = express.Router();

// ── ADMIN ONLY ROUTES (no protect middleware for all customers below) ──
router.get("/admin/all", protect, restrictTo("super_admin"), CustomerController.getAllCustomers);
router.get("/admin/:id", protect, restrictTo("super_admin"), CustomerController.getCustomerById);
router.patch("/admin/:id/block", protect, restrictTo("super_admin"), CustomerController.blockCustomer);
router.patch("/admin/:id/unblock", protect, restrictTo("super_admin"), CustomerController.unblockCustomer);

// Enforce authentication globally for all customer routes
router.use(protect);

/**
 * @openapi
 * /api/v1/customers/profile:
 *   get:
 *     summary: Retrieve authenticated customer profile
 *     description: Returns basic profile fields along with the wishlist and recently viewed products array.
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile details retrieved
 * 
 *   put:
 *     summary: Update profile details
 *     description: Allows modifying name and phone. Updates values in User document.
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Jane Smith
 *               phone:
 *                 type: string
 *                 example: "+1-202-555-0143"
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.route("/profile")
  .get(CustomerController.getProfile)
  .put(validateUpdateProfile, CustomerController.updateProfile);

/**
 * @openapi
 * /api/v1/customers/addresses:
 *   post:
 *     summary: Add shipping address
 *     description: Adds an address subdocument. If isDefault is true, all other user addresses are set to false.
 *     tags:
 *       - Customers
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
 *               - street
 *               - city
 *               - zip
 *               - country
 *               - phone
 *             properties:
 *               name:
 *                 type: string
 *                 example: Home Address
 *               street:
 *                 type: string
 *                 example: 742 Evergreen Terrace
 *               city:
 *                 type: string
 *                 example: Springfield
 *               state:
 *                 type: string
 *                 example: IL
 *               zip:
 *                 type: string
 *                 example: "62704"
 *               country:
 *                 type: string
 *                 example: "US"
 *               phone:
 *                 type: string
 *                 example: "555-6832"
 *               isDefault:
 *                 type: boolean
 *                 default: false
 *     responses:
 *       201:
 *         description: Address added successfully
 */
router.post("/addresses", validateAddress, CustomerController.addAddress);

/**
 * @openapi
 * /api/v1/customers/addresses/{addressId}:
 *   put:
 *     summary: Update shipping address details
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: addressId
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
 *         description: Address updated successfully
 * 
 *   delete:
 *     summary: Delete shipping address
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: addressId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Address deleted successfully
 */
router.route("/addresses/:addressId")
  .put(validateAddress, CustomerController.updateAddress)
  .delete(CustomerController.deleteAddress);

/**
 * @openapi
 * /api/v1/customers/wishlist:
 *   post:
 *     summary: Toggle product in customer wishlist
 *     description: Appends a product to the customer wishlist array, or removes it if already present.
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *                 example: 66928e48fc13ae30e4b8590c
 *     responses:
 *       200:
 *         description: Wishlist updated
 */
router.post("/wishlist", validateToggleWishlist, CustomerController.toggleWishlist);

/**
 * @openapi
 * /api/v1/customers/recently-viewed:
 *   post:
 *     summary: Append recently viewed product
 *     description: Shifts product ID to front of recently viewed array, capping it at a length of 5.
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *             properties:
 *               productId:
 *                 type: string
 *                 example: 66928e48fc13ae30e4b8590c
 *     responses:
 *       200:
 *         description: Recently viewed list updated
 */
router.post("/recently-viewed", validateToggleWishlist, CustomerController.addRecentlyViewed);

export default router;
