import morgan from "morgan";
import logger from "../utils/logger.js";

// Custom stream object to redirect Morgan logs to Winston logger
const stream = {
  write: (message) => logger.info(message.trim())
};

// Skip request logging in test environment
const skip = () => {
  const env = process.env.NODE_ENV || "development";
  return env === "test";
};

// Custom layout output format
const format = process.env.NODE_ENV === "production" ? "combined" : "dev";

export const morganMiddleware = morgan(
  // Use format dependent on environment
  format,
  { stream, skip }
);

export default morganMiddleware;
