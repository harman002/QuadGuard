
import dotenv from "dotenv";

dotenv.config();

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error("Missing JWT_SECRET in .env file");
}

export const config = {
  port: Number(process.env.PORT || 5001),

  nodeEnv: process.env.NODE_ENV || "development",

  clientOrigins: (
    process.env.CLIENT_ORIGIN || "http://localhost:5173"
  )
    .split(",")
    .map((value) => value.trim()),

  jwtSecret,

  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",

  // Temporary local database collection names
  tables: {
    users: "users",
    sites: "sites",
    viewpoints: "viewpoints",
    progress: "progress",
    materials: "materials",
    alerts: "alerts",
    reports: "reports",
    settings: "settings"
  }
};
