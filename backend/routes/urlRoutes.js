const express = require("express");
const {
  shortenUrl,
  redirectUrl,
  resolveUrl,
} = require("../controllers/urlController");

const router = express.Router();

router.post("/shorten", shortenUrl);
router.get("/api/resolve/:shortCode", resolveUrl);
router.get("/:shortCode", redirectUrl);

module.exports = router;
