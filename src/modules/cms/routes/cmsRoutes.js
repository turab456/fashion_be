import express from "express";
import CMSController from "../controllers/CMSController.js";
import {
  validateConfigureHomepage,
  validateCreateBanner,
  validateCreateFAQ,
  validateCreatePage
} from "../validators/cmsValidators.js";
import { protect, restrictTo } from "../../../middlewares/auth.js";

const router = express.Router();

// ====================================================
// PUBLIC READ ROUTES
// ====================================================

/**
 * @openapi
 * /api/v1/cms/homepage:
 *   get:
 *     summary: Retrieve active homepage dynamic layout
 *     description: Returns enabled sections matching current scheduled dates, sorted by sortOrder.
 *     tags:
 *       - CMS
 *     responses:
 *       200:
 *         description: Active layouts retrieved successfully
 */
router.get("/homepage", CMSController.getActiveHomepage);

/**
 * @openapi
 * /api/v1/cms/banners:
 *   get:
 *     summary: Retrieve active banners by position
 *     tags:
 *       - CMS
 *     parameters:
 *       - name: position
 *         in: query
 *         schema:
 *           type: string
 *           enum: [Hero, Collection, Category, Offer, Festival, Popup]
 *     responses:
 *       200:
 *         description: Banners lists retrieved
 */
router.get("/banners", CMSController.getActiveBanners);

/**
 * @openapi
 * /api/v1/cms/banners/{id}/click:
 *   post:
 *     summary: Track banner conversion clicks
 *     description: Increments the clickCount KPI of the specified banner.
 *     tags:
 *       - CMS
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Click logged
 */
router.post("/banners/:id/click", CMSController.clickBanner);

/**
 * @openapi
 * /api/v1/cms/faqs:
 *   get:
 *     summary: Retrieve active FAQs
 *     tags:
 *       - CMS
 *     parameters:
 *       - name: category
 *         in: query
 *         schema:
 *           type: string
 *           enum: [General, Shipping, Refunds, Sizing]
 *     responses:
 *       200:
 *         description: FAQs retrieved successfully
 */
router.get("/faqs", CMSController.getActiveFAQs);

/**
 * @openapi
 * /api/v1/cms/pages/{slug}:
 *   get:
 *     summary: Retrieve policy page details by slug
 *     description: Fetches markdown rich contents for Lookbooks, Privacy policy, or shipping terms.
 *     tags:
 *       - CMS
 *     parameters:
 *       - name: slug
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Details retrieved
 *       404:
 *         description: Page not found or inactive
 */
router.get("/pages/:slug", CMSController.getPageBySlug);


// ====================================================
// PROTECTED ADMINISTRATOR ONLY ROUTES
// ====================================================
router.use(protect, restrictTo("super_admin"));

// Homepage Sections Admin
router.get("/homepage/admin/all", CMSController.getHomepageAdmin);
router.put("/homepage/:sectionKey", validateConfigureHomepage, CMSController.configureHomepage);

// Banners Admin
router.route("/banners")
  .get(CMSController.getBannersAdmin)
  .post(validateCreateBanner, CMSController.createBanner);

router.route("/banners/:id")
  .put(validateCreateBanner, CMSController.updateBanner)
  .delete(CMSController.deleteBanner);

// FAQs Admin
router.route("/faqs")
  .get(CMSController.getFAQsAdmin)
  .post(validateCreateFAQ, CMSController.createFAQ);

router.route("/faqs/:id")
  .put(validateCreateFAQ, CMSController.updateFAQ)
  .delete(CMSController.deleteFAQ);

// Pages Admin
router.route("/pages")
  .get(CMSController.getPagesAdmin)
  .post(validateCreatePage, CMSController.createPage);

router.route("/pages/:id")
  .put(validateCreatePage, CMSController.updatePage)
  .delete(CMSController.deletePage);

export default router;
