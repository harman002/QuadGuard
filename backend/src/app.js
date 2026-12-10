import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { createRouter } from "./routes.js";
import { createAuth } from "./auth.js";
import { createStore } from "./data/index.js";

export function createApp(config, store = createStore(config)) {
  const app = express();
  app.set("trust proxy", 1); // Render sits behind one proxy; needed for correct client IPs in rate limiting
  app.disable("x-powered-by");
  app.use(helmet());
  // Only the dashboard origin(s) from FRONTEND_ORIGIN may call the API from a browser.
  app.use(cors({ origin: config.frontendOrigins, methods: ["GET", "POST", "PATCH"], allowedHeaders: ["Content-Type", "Authorization"] }));
  app.use(express.json({ limit: "20kb" }));
  if (config.nodeEnv !== "test") app.use(morgan("tiny")); // logs method, path, status only; never bodies

  app.get("/", (req, res) => res.json({ service: "QuadGuard API", health: "/api/health" }));
  app.use("/api", createRouter({ config, store, auth: createAuth(config) }));

  app.use((req, res) => res.status(404).json({ message: "Route not found" }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error("API error:", err.name, err.message);
    if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON" });
    res.status(500).json({ message: config.nodeEnv === "production" ? "Internal server error" : err.message });
  });
  return app;
}
