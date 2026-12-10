import "dotenv/config";
import { loadConfig } from "./config.js";
import { createApp } from "./app.js";

const config = loadConfig();
createApp(config).listen(config.port, () =>
  console.log(`QuadGuard API listening on port ${config.port} (DATA_SOURCE=${config.dataSource})`)
);
