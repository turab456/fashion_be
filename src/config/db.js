import mongoose from "mongoose";
import logger from "../utils/logger.js";

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/aura_fashion";

  try {
    const conn = await mongoose.connect(mongoURI, {
      autoIndex: true, // Auto-build indexes in development; fits Mongoose model setups
    });

    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

// Listeners for database connection state changes
mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB connection disconnected. Retrying...");
});

mongoose.connection.on("error", (err) => {
  logger.error(`MongoDB connection error event: ${err.message}`);
});

// Graceful closing of Mongoose connection when server shuts down
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  logger.info("Mongoose default connection closed through app termination (SIGINT).");
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await mongoose.connection.close();
  logger.info("Mongoose default connection closed through app termination (SIGTERM).");
  process.exit(0);
});

export default connectDB;
