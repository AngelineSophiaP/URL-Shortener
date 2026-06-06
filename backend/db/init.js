const fs = require("fs");
const path = require("path");
const db = require(".");

async function initSchema() {
  const schemaPath = path.join(__dirname, "schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf8");
  await db.query(sql);
  console.log("Database schema initialized");
}

module.exports = initSchema;
