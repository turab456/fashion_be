import { Campaign } from "../models/Campaign.js";
import AppError from "../../../utils/AppError.js";
import geoip from "geoip-lite";

// ==========================================
// Admin Operations
// ==========================================

export const createCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.create(req.body);
    res.status(201).json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
};

export const getCampaigns = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.type) query.type = req.query.type;

    const campaigns = await Campaign.find(query).sort({ priority: -1, createdAt: -1 });
    res.status(200).json({ success: true, data: campaigns });
  } catch (err) {
    next(err);
  }
};

export const updateCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!campaign) return next(new AppError("Campaign not found", 404));
    res.status(200).json({ success: true, data: campaign });
  } catch (err) {
    next(err);
  }
};

export const deleteCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
    if (!campaign) return next(new AppError("Campaign not found", 404));
    res.status(200).json({ success: true, message: "Campaign deleted successfully" });
  } catch (err) {
    next(err);
  }
};

// ==========================================
// Public/Storefront Operations
// ==========================================

export const getActiveCampaign = async (req, res, next) => {
  try {
    const now = new Date();
    
    // Find highest priority active campaign that meets scheduling requirements
    const activeCampaigns = await Campaign.find({
      status: "Active",
      $or: [
        { "scheduling.startDate": null },
        { "scheduling.startDate": { $lte: now } }
      ],
      $or: [
        { "scheduling.endDate": null },
        { "scheduling.endDate": { $gte: now } }
      ]
    }).sort({ priority: -1, createdAt: -1 }).limit(1);

    if (activeCampaigns.length === 0) {
      return res.status(200).json({ success: true, campaign: null });
    }

    res.status(200).json({ success: true, campaign: activeCampaigns[0] });
  } catch (err) {
    next(err);
  }
};

export const trackCampaignInteraction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type } = req.body; // "impression", "click"

    if (!["impression", "click"].includes(type)) {
      return res.status(400).json({ success: false, message: "Invalid track type" });
    }

    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip;
    const cleanIp = ip ? ip.split(',')[0].trim() : '';
    let geo = geoip.lookup(cleanIp);
    
    // For local testing (127.0.0.1) mock a location
    if (cleanIp === '127.0.0.1' || cleanIp === '::1' || !geo) {
      geo = { country: "IN", region: "KA", city: "Bangalore" };
    }

    const { country, region, city } = geo;

    const incField = type === "impression" ? "analytics.impressions" : "analytics.clicks";
    const regionIncImp = type === "impression" ? 1 : 0;
    const regionIncClick = type === "click" ? 1 : 0;

    // Try to update existing region
    const result = await Campaign.updateOne(
      { _id: id, "analytics.regions": { $elemMatch: { country, region, city } } },
      { 
        $inc: {
           [incField]: 1,
           "analytics.regions.$.impressions": regionIncImp,
           "analytics.regions.$.clicks": regionIncClick
        }
      }
    );

    if (result.modifiedCount === 0) {
      // Region not found in array, push new region
      await Campaign.updateOne(
        { _id: id },
        {
          $inc: { [incField]: 1 },
          $push: {
            "analytics.regions": {
              country, region, city, 
              impressions: regionIncImp,
              clicks: regionIncClick
            }
          }
        }
      );
    }

    res.status(200).json({ success: true, message: "Tracked atomically" });
  } catch (err) {
    next(err);
  }
};
