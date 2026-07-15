import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import startCronJobs from "./cron/cron.js";
import logger from "./utils/logger.js";

// Handle uncaught system-level exceptions (Shut down immediately since the process is in an undefined state)
process.on("uncaughtException", (err) => {
  logger.error("UNCAUGHT EXCEPTION! Shutting down server...", err);
  process.exit(1);
});

// Load Env variables
dotenv.config();

// Connect to MongoDB Database
connectDB();

// Start scheduled cron automation tasks
startCronJobs();

const port = process.env.PORT || 5000;
const server = app.listen(port, () => {
  logger.info(`Server is active and listening on port: ${port} [Environment: ${process.env.NODE_ENV || "development"}]`);
  logger.info(`API Playground (Swagger) is available at: http://localhost:${port}/api-docs`);
});

// Handle unhandled promise rejections (Close server socket connections first before shutting down)
process.on("unhandledRejection", (err) => {
  logger.error("UNHANDLED REJECTION! Shutting down server gracefully...", err);
  server.close(() => {
    process.exit(1);
  });
});
