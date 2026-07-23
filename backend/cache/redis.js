const Redis = require("ioredis");
const { redisConfig } = require("../config/redisConfig");

const redis = new Redis({
  host: redisConfig.host,
  port: redisConfig.port,
  lazyConnect: true,
  enableOfflineQueue: true,
  maxRetriesPerRequest: 1,
  retryStrategy(times) {
    return Math.min(times * 50, 2000);
  },
});

let connectionStatus = "disconnected";

function updateConnectionStatus(status) {
  connectionStatus = status;
}

redis.on("connect", () => {
  updateConnectionStatus("connecting");
});

redis.on("ready", () => {
  updateConnectionStatus("ready");
});

redis.on("reconnecting", () => {
  updateConnectionStatus("reconnecting");
});

redis.on("error", (error) => {
  updateConnectionStatus("error");
  console.warn("Redis error:", error.message);
});

redis.on("close", () => {
  updateConnectionStatus("closed");
});

async function connectRedis() {
  if (
    ["connect", "connecting", "ready", "reconnecting"].includes(redis.status)
  ) {
    return true;
  }

  try {
    await redis.connect();
    updateConnectionStatus("ready");
    return true;
  } catch (error) {
    updateConnectionStatus("error");
    console.warn("Redis unavailable at startup:", error.message);
    return false;
  }
}

function parseInfoValue(info, key) {
  const match = info.match(new RegExp(`^${key}:(.+)$`, "m"));
  return match ? match[1].trim() : null;
}

async function getRedisHealthStatus() {
  if (redis.status !== "ready") {
    return {
      status: "disconnected",
      usedMemory: null,
      maxMemory: redisConfig.maxMemory,
      evictionPolicy: redisConfig.maxMemoryPolicy,
      keyCount: null,
      ttlSeconds: redisConfig.cacheTtlSeconds,
      error: "Redis is not available",
    };
  }

  try {
    const [memoryInfo, keyCount] = await Promise.all([
      redis.info("memory"),
      redis.dbsize(),
    ]);

    return {
      status: "connected",
      usedMemory: parseInfoValue(memoryInfo, "used_memory_human"),
      maxMemory:
        parseInfoValue(memoryInfo, "maxmemory_human") || redisConfig.maxMemory,
      evictionPolicy:
        parseInfoValue(memoryInfo, "maxmemory_policy") ||
        redisConfig.maxMemoryPolicy,
      keyCount,
      ttlSeconds: redisConfig.cacheTtlSeconds,
    };
  } catch (error) {
    console.warn("Redis health check failed:", error.message);
    return {
      status: "error",
      usedMemory: null,
      maxMemory: redisConfig.maxMemory,
      evictionPolicy: redisConfig.maxMemoryPolicy,
      keyCount: null,
      ttlSeconds: redisConfig.cacheTtlSeconds,
      error: error.message,
    };
  }
}

module.exports = redis;
module.exports.connectRedis = connectRedis;
module.exports.getRedisHealthStatus = getRedisHealthStatus;
module.exports.getConnectionStatus = () => connectionStatus;
module.exports.redisConfig = redisConfig;
