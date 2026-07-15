import { Traffic } from "../models/Traffic.js";
import geoip from "geoip-lite";

// Helper to determine device type from User Agent
const getDeviceType = (userAgent) => {
  if (!userAgent) return "Desktop";
  const ua = userAgent.toLowerCase();
  if (ua.includes("ipad") || (ua.includes("android") && !ua.includes("mobi")) || ua.includes("tablet")) {
    return "Tablet";
  }
  if (ua.includes("mobi") || ua.includes("iphone") || ua.includes("android") || ua.includes("windows phone")) {
    return "Mobile";
  }
  return "Desktop";
};

export const logHit = async (req, res, next) => {
  try {
    const { path, referrer } = req.body;
    if (!path) {
      return res.status(400).json({ success: false, message: "Path is required" });
    }

    // Capture IP
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || req.ip;
    const cleanIp = ip ? ip.split(",")[0].trim() : "";

    // Resolve geo details
    let geo = geoip.lookup(cleanIp);
    if (cleanIp === "127.0.0.1" || cleanIp === "::1" || !geo) {
      // Mock Indian Bangalore location for localhost testing
      geo = { country: "IN", region: "KA", city: "Bangalore" };
    }

    // Determine device
    const userAgent = req.headers["user-agent"];
    const device = getDeviceType(userAgent);

    const hit = await Traffic.create({
      ip: cleanIp,
      country: geo.country || "Unknown",
      region: geo.region || "Unknown",
      city: geo.city || "Unknown",
      device,
      path,
      referrer: referrer || ""
    });

    res.status(201).json({ success: true, hit });
  } catch (err) {
    next(err);
  }
};

export const getTrafficStats = async (req, res, next) => {
  try {
    // Time frame: last 30 days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    // Total page views & unique visitors
    const totalViewsPromise = Traffic.countDocuments({ createdAt: { $gte: startDate } });
    const uniqueVisitorsPromise = Traffic.distinct("ip", { createdAt: { $gte: startDate } });

    // Device breakdown
    const deviceStatsPromise = Traffic.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: "$device", count: { $sum: 1 } } }
    ]);

    // Geo breakdown
    const geoStatsPromise = Traffic.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { country: "$country", region: "$region", city: "$city" },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 100 }
    ]);

    // Path choices ("People's Choice")
    const pathStatsPromise = Traffic.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: "$path", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 }
    ]);

    const [totalViews, uniqueVisitors, deviceStats, geoStats, pathStats] = await Promise.all([
      totalViewsPromise,
      uniqueVisitorsPromise,
      deviceStatsPromise,
      geoStatsPromise,
      pathStatsPromise
    ]);

    // Map aggregates to cleaner formats
    const formattedGeo = geoStats.map((item) => ({
      country: item._id.country,
      region: item._id.region,
      city: item._id.city,
      count: item.count
    }));

    const formattedDevices = deviceStats.map((item) => ({
      device: item._id,
      count: item.count
    }));

    const formattedPaths = pathStats.map((item) => ({
      path: item._id,
      count: item.count
    }));

    res.status(200).json({
      success: true,
      data: {
        totalViews,
        uniqueVisitorsCount: uniqueVisitors.length,
        devices: formattedDevices,
        locations: formattedGeo,
        paths: formattedPaths
      }
    });
  } catch (err) {
    next(err);
  }
};
