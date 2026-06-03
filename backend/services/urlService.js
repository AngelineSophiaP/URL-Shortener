const crypto = require("crypto");
const { v4: uuidv4 } = require("uuid");
const urlModel = require("../models/urlModel");

const SHORT_CODE_LENGTH = 6;
const MAX_ATTEMPTS = 5;
const ALPHABET =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

function generateShortCode() {
  const bytes = crypto.randomBytes(SHORT_CODE_LENGTH);
  let code = "";
  for (let i = 0; i < SHORT_CODE_LENGTH; i += 1) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return code;
}

async function findByOriginalUrl(originalUrl) {
  return urlModel.findByOriginalUrl(originalUrl);
}

async function findByShortCode(shortCode) {
  return urlModel.findByShortCode(shortCode);
}

async function createShortUrl(originalUrl) {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const shortCode = generateShortCode();
    const existing = await urlModel.findByShortCode(shortCode);
    if (existing) {
      continue;
    }

    const created = await urlModel.createUrl({
      id: uuidv4(),
      originalUrl,
      shortCode,
    });

    return created;
  }

  throw new Error("Failed to generate unique short code");
}

module.exports = {
  findByOriginalUrl,
  findByShortCode,
  createShortUrl,
};
