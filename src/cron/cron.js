import cron from "node-cron";
import logger from "../utils/logger.js";
import Order from "../modules/order/models/Order.js";
import OrderService from "../modules/order/services/OrderService.js";
import Product from "../modules/product/models/Product.js";
import { Banner } from "../modules/cms/models/CMSModels.js";

/**
 * Initializes all store scheduled background cron jobs.
 */
export const startCronJobs = () => {
  logger.info("Initializing background cron job tasks...");

  // 1. Task: Release Expired Reserved Stocks (Runs every 10 minutes)
  cron.schedule("*/10 * * * *", async () => {
    logger.info("Cron: Checking for abandoned checkout sessions to release stock...");
    try {
      const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);

      // Find Pending orders created over 15 minutes ago that haven't been paid
      const abandonedOrders = await Order.find({
        status: "Pending",
        "paymentDetails.paymentStatus": "Pending",
        createdAt: { $lte: fifteenMinsAgo }
      });

      if (abandonedOrders.length > 0) {
        logger.info(`Cron: Found ${abandonedOrders.length} abandoned orders. Processing rollbacks...`);
        for (const order of abandonedOrders) {
          try {
            await OrderService.cancelOrExpireOrder(order.orderId);
            logger.info(`Cron: Successfully released stock for abandoned order ${order.orderId}`);
          } catch (err) {
            logger.error(`Cron: Failed to release stock for order ${order.orderId}: ${err.message}`);
          }
        }
      }
    } catch (error) {
      logger.error(`Cron error in abandoned order stock release: ${error.message}`);
    }
  });

  // 2. Task: Publish Scheduled Products (Runs hourly at minute 0)
  cron.schedule("0 * * * *", async () => {
    logger.info("Cron: Checking for scheduled products to publish...");
    try {
      const now = new Date();
      const scheduledProducts = await Product.find({
        status: "Scheduled",
        publishSchedule: { $lte: now }
      });

      if (scheduledProducts.length > 0) {
        logger.info(`Cron: Found ${scheduledProducts.length} products ready for launch.`);
        for (const product of scheduledProducts) {
          product.status = "Active";
          await product.save();
          logger.info(`Cron: Product '${product.name}' is now active and visible on catalog.`);
        }
      }
    } catch (error) {
      logger.error(`Cron error in product publishing: ${error.message}`);
    }
  });

  // 3. Task: Expire Completed Banners (Runs hourly at minute 5)
  cron.schedule("5 * * * *", async () => {
    logger.info("Cron: Checking for expired campaign banners...");
    try {
      const now = new Date();
      
      // Deactivate banners whose scheduling end date has passed
      const result = await Banner.updateMany(
        {
          status: "Active",
          "scheduling.endDate": { $lt: now }
        },
        {
          $set: { status: "Inactive" }
        }
      );

      if (result.modifiedCount > 0) {
        logger.info(`Cron: Successfully deactivated ${result.modifiedCount} expired campaign banners.`);
      }
    } catch (error) {
      logger.error(`Cron error in banner cleanups: ${error.message}`);
    }
  });
};

export default startCronJobs;
