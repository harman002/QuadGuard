
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import router from "./routes.js";
import { config } from "./config.js";

const app = express();

// Security
app.use(helmet());

// CORS
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || config.clientOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Origin not allowed by CORS"));
      }
    }
  })
);

// Body parser
app.use(express.json({ limit: "2mb" }));

// Logger
app.use(morgan("dev"));

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to QuadGuard Backend",
    status: "Running",
    service: "QuadGuard API",
    healthCheck: "/api/health"
  });
});

// API rate limiter
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);

// All API routes
app.use("/api", router);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
    path: req.originalUrl
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Backend Error:", err);

  if (err.name === "ResourceNotFoundException") {
    return res.status(500).json({
      message: "DynamoDB table not found. Check AWS configuration."
    });
  }

  res.status(500).json({
    message:
      config.nodeEnv === "production"
        ? "Internal server error"
        : err.message || "Internal server error"
  });
});

export default app;
