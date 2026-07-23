require("dotenv").config();

const redisConfig = {
  host: process.env.REDIS_HOST || "localhost",
  port: Number(process.env.REDIS_PORT || 6379),
  // TTL keeps stale mappings from living forever, while LFU helps Redis evict
  // rarely used entries when memory is full.
  cacheTtlSeconds: Number(process.env.CACHE_TTL || 3600),
  maxMemory: process.env.REDIS_MAX_MEMORY || "256mb",
  maxMemoryPolicy: process.env.REDIS_MAX_MEMORY_POLICY || "allkeys-lfu",
};

function getRedisConfigSummary() {
  return {
    host: redisConfig.host,
    port: redisConfig.port,
    cacheTtlSeconds: redisConfig.cacheTtlSeconds,
    maxMemory: redisConfig.maxMemory,
    maxMemoryPolicy: redisConfig.maxMemoryPolicy,
  };
}

module.exports = {
  redisConfig,
  getRedisConfigSummary,
};
