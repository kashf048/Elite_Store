import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import xss from "xss-clean";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

// ✅ Resolve __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Load .env file explicitly
dotenv.config({ path: path.resolve(".env") });

// ✅ Import database connection
import connectDB from "./config/database.js";

// ✅ Import middleware
import {
  globalErrorHandler,
  notFound,
  logError,
} from "./middleware/errorHandler.js";
import { handleUploadError } from "./middleware/upload.js";

// ✅ Import routes
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import categoryRoutes from "./routes/categories.js";
import userRoutes from "./routes/users.js";
import cartRoutes from "./routes/cart.js";
import wishlistRoutes from "./routes/wishlist.js";
import orderRoutes from "./routes/orders.js";
import couponRoutes from "./routes/coupons.js";

// ✅ Admin routes
import adminProductRoutes from "./routes/adminProducts.js";
import adminCategoryRoutes from "./routes/adminCategories.js";
import adminUserRoutes from "./routes/adminUsers.js";
import adminOrderRoutes from "./routes/adminOrders.js";

// ✅ Create Express app
const app = express();

// ✅ Cookie Parser
app.use(cookieParser());

// ✅ Connect Database
connectDB();

// ✅ Trust proxy (for rate limiting behind reverse proxies)
app.set("trust proxy", 1);

// ✅ Security Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// ✅ CORS Setup
const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:5173",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:3000",
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};
app.use(cors(corsOptions));

// ✅ Rate Limiter
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later.",
  },
});
app.use("/api/", limiter);

// ✅ Body Parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ✅ Data Sanitization
app.use(mongoSanitize());
app.use(xss());

// ✅ Compression & Logging
app.use(compression());
app.use(morgan(process.env.NODE_ENV === "development" ? "dev" : "combined"));

// ✅ Static Uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Health Check Route
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running ✅",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// ✅ API Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/users", userRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/coupons", couponRoutes);

// ✅ Admin Routes
app.use("/api/admin/products", adminProductRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/orders", adminOrderRoutes);

// ✅ API Documentation Route
app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "E-commerce API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      products: "/api/products",
      categories: "/api/categories",
      users: "/api/users",
      cart: "/api/cart",
      wishlist: "/api/wishlist",
      orders: "/api/orders",
      coupons: "/api/coupons",
      admin: {
        products: "/api/admin/products",
        categories: "/api/admin/categories",
        users: "/api/admin/users",
        orders: "/api/admin/orders",
      },
    },
  });
});

// ✅ Serve Frontend in Production
if (process.env.NODE_ENV === "production") {
  // Serve static files from React app
  app.use(express.static(path.join(__dirname, "../frontend/dist")));
  
  // Handle React routing - serve index.html for all non-API routes
  app.get("*", (req, res) => {
    if (!req.path.startsWith("/api")) {
      res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
    }
  });
} else {
  // ✅ Root Route for Development
  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      message: "Backend is running successfully ✅",
      api: `http://localhost:${process.env.PORT || 5000}/api`,
    });
  });
}

// ✅ Error Handling Middlewares
app.use(handleUploadError);
app.use(logError);
app.use(notFound);
app.use(globalErrorHandler);

// ✅ Graceful Shutdown & Error Events
["SIGTERM", "SIGINT"].forEach((signal) =>
  process.on(signal, () => {
    console.log(`${signal} received. Shutting down gracefully...`);
    process.exit(0);
  })
);

process.on("unhandledRejection", (err) => {
  console.error("💥 Unhandled Promise Rejection:", err.message);
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error("💥 Uncaught Exception:", err.message);
  process.exit(1);
});

// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
🚀 Server running in ${process.env.NODE_ENV || "development"} mode
📡 Listening on port ${PORT}
🌐 API: http://localhost:${PORT}/api
📚 Health: http://localhost:${PORT}/health
🔗 Frontend: ${process.env.FRONTEND_URL || "http://localhost:5173"}
  `);
});

export default app;
