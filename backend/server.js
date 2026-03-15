const { createApp } = require("./src/app");
const { env } = require("./src/config/env");
const { logger } = require("./src/utils/logger");

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`Server listening on port ${env.PORT}`);
});

const shutdown = async (signal) => {
  logger.info(`Received ${signal}, shutting down`);
  server.close(() => process.exit(0));
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
