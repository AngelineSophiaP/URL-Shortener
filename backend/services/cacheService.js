const redis = require("../cache/redis");
const { redisConfig } = require("../config/redisConfig");

const ORIGINAL_PREFIX = "url:orig:";
const SHORT_PREFIX = "url:short:";

function originalKey(originalUrl) {
  return `${ORIGINAL_PREFIX}${encodeURIComponent(originalUrl)}`;
}

function shortKey(shortCode) {
  return `${SHORT_PREFIX}${shortCode}`;
}

async function getCachedShortCode(originalUrl) {
  try {
    return await redis.get(originalKey(originalUrl));
  } catch (error) {
    console.warn("Redis short-code cache read failed:", error.message);
    return null;
  }
}

async function getCachedOriginalUrl(shortCode) {
  try {
    return await redis.get(shortKey(shortCode));
  } catch (error) {
    console.warn("Redis original-url cache read failed:", error.message);
    return null;
  }
}

async function cacheUrlMapping(shortCode, originalUrl) {
  try {
    // TTL is still required so stale mappings expire automatically even when the
    // URL remains popular, and LFU helps evict rarely used entries when memory is full.
    const pipeline = redis.pipeline();
    pipeline.setex(
      originalKey(originalUrl),
      redisConfig.cacheTtlSeconds,
      shortCode,
    );
    pipeline.setex(
      shortKey(shortCode),
      redisConfig.cacheTtlSeconds,
      originalUrl,
    );
    await pipeline.exec();
  } catch (error) {
    console.warn("Redis cache write failed:", error.message);
  }
}

module.exports = {
  getCachedShortCode,
  getCachedOriginalUrl,
  cacheUrlMapping,
};
