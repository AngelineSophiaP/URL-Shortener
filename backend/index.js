require("dotenv").config();
const express = require("express");
const cors = require("cors");
const urlRoutes = require("./routes/urlRoutes");
const { initProducer } = require("./kafka/producer");
const initSchema = require("./db/init");
const { connectRedis, getRedisHealthStatus } = require("./cache/redis");
const { getRedisConfigSummary } = require("./config/redisConfig");

const app = express();
app.use(cors({ exposedHeaders: ["Location"] }));
app.use(express.json());

app.get("/health/redis", async (_req, res) => {
  const health = await getRedisHealthStatus();
  res.json(health);
});

app.use("/", urlRoutes);

const PORT = process.env.PORT;

async function logRedisStartup() {
  const connected = await connectRedis();
  const summary = getRedisConfigSummary();

  console.log(`Redis connected: ${connected ? "yes" : "no"}`);
  console.log(`Cache TTL: ${summary.cacheTtlSeconds} seconds`);
  console.log(`Max memory: ${summary.maxMemory}`);
  console.log(`Eviction policy: ${summary.maxMemoryPolicy}`);

  if (!connected) {
    console.warn("Redis unavailable; continuing with PostgreSQL only.");
  }
}

async function start() {
  await initSchema();
  await initProducer();
  await logRedisStartup();

  app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
