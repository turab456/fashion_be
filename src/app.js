import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";

// Middleware imports
import morganMiddleware from "./middlewares/morgan.js";
import globalErrorHandler from "./middlewares/errorHandler.js";
import AppError from "./utils/AppError.js";

// Routes imports
import authRoutes from "./modules/auth/routes/authRoutes.js";
import masterRoutes from "./modules/master/routes/masterRoutes.js";
import productRoutes from "./modules/product/routes/productRoutes.js";
import cartRoutes from "./modules/customer/routes/cartRoutes.js";
import customerRoutes from "./modules/customer/routes/customerRoutes.js";
import orderRoutes from "./modules/order/routes/orderRoutes.js";
import reviewRoutes from "./modules/review/routes/reviewRoutes.js";
import cmsRoutes from "./modules/cms/routes/cmsRoutes.js";
import couponRoutes from "./modules/coupon/routes/couponRoutes.js";
import marketingRoutes from "./modules/marketing/routes/campaignRoutes.js";
import trafficRoutes from "./modules/traffic/routes/trafficRoutes.js";

// Swagger docs setup
import { serveSwaggerDocs } from "./swagger/swagger.js";

const app = express();

// 1. GLOBAL MIDDLEWARES
// Security headers
app.use(helmet({
  crossOriginResourcePolicy: false
}));

// Enable CORS
app.use(cors({
  origin: "*"
}));

// Gzip compression
app.use(compression());

// Capture raw body buffers (Required to verify Stripe/Razorpay signature hashes inside payment webhook controllers)
app.use(express.json({
  limit: "50mb",
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Morgan request logging mapped to Winston streams
app.use(morganMiddleware);

// Serve static uploaded files
import path from "path";
app.use("/uploads", express.static(path.join(process.cwd(), "public", "uploads")));


// 2. MOUNT ROUTES
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/master", masterRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/customers", customerRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/cms", cmsRoutes);
app.use("/api/v1/coupons", couponRoutes);
app.use("/api/v1/marketing", marketingRoutes);
app.use("/api/v1/traffic", trafficRoutes);

// Mounting Swagger OpenAPI Doc panel
serveSwaggerDocs(app);


// 3. UNHANDLED ROUTES FALLBACK
app.use("*", (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server.`, 404));
});


// 4. GLOBAL ERROR HANDLER MIDDLEWARE
app.use(globalErrorHandler);

export default app;
