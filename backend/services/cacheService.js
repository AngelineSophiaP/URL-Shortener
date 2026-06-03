const redis = require("../cache/redis");

const ORIGINAL_PREFIX = "url:orig:";
const SHORT_PREFIX = "url:short:";
const CACHE_TTL_SECONDS = 60 * 60;

function originalKey(originalUrl) {
  return `${ORIGINAL_PREFIX}${encodeURIComponent(originalUrl)}`;
}

function shortKey(shortCode) {
  return `${SHORT_PREFIX}${shortCode}`;
}

async function getCachedShortCode(originalUrl) {
  return redis.get(originalKey(originalUrl));
}

async function getCachedOriginalUrl(shortCode) {
  return redis.get(shortKey(shortCode));
}

async function cacheUrlMapping(shortCode, originalUrl) {
  const pipeline = redis.pipeline();
  pipeline.setex(originalKey(originalUrl), CACHE_TTL_SECONDS, shortCode);
  pipeline.setex(shortKey(shortCode), CACHE_TTL_SECONDS, originalUrl);
  await pipeline.exec();
}

module.exports = {
  getCachedShortCode,
  getCachedOriginalUrl,
  cacheUrlMapping,
};
