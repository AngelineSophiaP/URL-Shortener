const db = require("../db");

async function findByOriginalUrl(originalUrl) {
  const { rows } = await db.query(
    "SELECT id, original_url, short_code, created_at FROM urls WHERE original_url = $1 LIMIT 1",
    [originalUrl],
  );
  return rows[0];
}

async function findByShortCode(shortCode) {
  const { rows } = await db.query(
    "SELECT id, original_url, short_code, created_at FROM urls WHERE short_code = $1 LIMIT 1",
    [shortCode],
  );
  return rows[0];
}

async function createUrl({ id, originalUrl, shortCode }) {
  const { rows } = await db.query(
    "INSERT INTO urls (id, original_url, short_code, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, original_url, short_code, created_at",
    [id, originalUrl, shortCode],
  );
  return rows[0];
}

module.exports = {
  findByOriginalUrl,
  findByShortCode,
  createUrl,
};
