import express from "express";
import { protect, restrictTo } from "../../../middlewares/auth.js";
import { logHit, getTrafficStats } from "../controllers/trafficController.js";

const router = express.Router();

// Public route to log page visits from storefront
router.post("/hit", logHit);

// Admin-only route to retrieve aggregated traffic insights
router.get("/stats", protect, restrictTo("admin", "super_admin"), getTrafficStats);

export default router;
