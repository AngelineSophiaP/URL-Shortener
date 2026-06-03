const {
  getCachedShortCode,
  getCachedOriginalUrl,
  cacheUrlMapping,
} = require("../services/cacheService");
const {
  findByOriginalUrl,
  findByShortCode,
  createShortUrl,
} = require("../services/urlService");
const { publishEvent } = require("../kafka/producer");

const BASE_SHORT_URL = process.env.BASE_URL || "http://localhost:5000";

function isValidUrl(value) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

async function shortenUrl(req, res) {
  const { originalUrl } = req.body || {};

  if (!originalUrl || !isValidUrl(originalUrl)) {
    return res.status(400).json({ message: "Invalid originalUrl" });
  }

  const cachedShortCode = await getCachedShortCode(originalUrl);
  if (cachedShortCode) {
    return res.json({ shortUrl: `${BASE_SHORT_URL}/${cachedShortCode}` });
  }

  const existing = await findByOriginalUrl(originalUrl);
  if (existing) {
    await cacheUrlMapping(existing.short_code, existing.original_url);
    return res.json({ shortUrl: `${BASE_SHORT_URL}/${existing.short_code}` });
  }

  const created = await createShortUrl(originalUrl);
  await cacheUrlMapping(created.short_code, created.original_url);

  await publishEvent("url-created", {
    originalUrl: created.original_url,
    shortCode: created.short_code,
    timestamp: new Date().toISOString(),
  });

  return res.json({ shortUrl: `${BASE_SHORT_URL}/${created.short_code}` });
}

async function redirectUrl(req, res) {
  const { shortCode } = req.params;

  if (!shortCode) {
    return res.status(400).json({ message: "Missing shortCode" });
  }

  const cachedOriginal = await getCachedOriginalUrl(shortCode);
  if (cachedOriginal) {
    await publishEvent("url-accessed", {
      shortCode,
      timestamp: new Date().toISOString(),
    });
    return res.redirect(cachedOriginal);
  }

  const existing = await findByShortCode(shortCode);
  if (!existing) {
    return res.status(404).json({ message: "Short URL not found" });
  }

  await cacheUrlMapping(existing.short_code, existing.original_url);

  await publishEvent("url-accessed", {
    shortCode: existing.short_code,
    timestamp: new Date().toISOString(),
  });

  return res.redirect(existing.original_url);
}

async function resolveUrl(req, res) {
  const { shortCode } = req.params;

  if (!shortCode) {
    return res.status(400).json({ message: "Missing shortCode" });
  }

  const cachedOriginal = await getCachedOriginalUrl(shortCode);
  if (cachedOriginal) {
    return res.json({ originalUrl: cachedOriginal });
  }

  const existing = await findByShortCode(shortCode);
  if (!existing) {
    return res.status(404).json({ message: "Short URL not found" });
  }

  await cacheUrlMapping(existing.short_code, existing.original_url);

  return res.json({ originalUrl: existing.original_url });
}

module.exports = {
  shortenUrl,
  redirectUrl,
  resolveUrl,
};
