import express from "express";
import { protect, restrictTo } from "../../../middlewares/auth.js";
import {
  createCampaign,
  getCampaigns,
  updateCampaign,
  deleteCampaign,
  getActiveCampaign,
  trackCampaignInteraction
} from "../controllers/campaignController.js";

const router = express.Router();

// ==========================================
// Public Routes (Storefront serving & tracking)
// ==========================================
router.get("/campaigns/active", getActiveCampaign);
router.post("/campaigns/track/:id", trackCampaignInteraction);

// ==========================================
// Protected Admin Routes
// ==========================================
router.use(protect);
router.use(restrictTo("admin", "super_admin"));

router
  .route("/campaigns")
  .get(getCampaigns)
  .post(createCampaign);

router
  .route("/campaigns/:id")
  .put(updateCampaign)
  .delete(deleteCampaign);

export default router;
