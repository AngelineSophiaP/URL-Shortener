require("dotenv").config();
const express = require("express");
const cors = require("cors");
const urlRoutes = require("./routes/urlRoutes");
const { initProducer } = require("./kafka/producer");
const initSchema = require("./db/init");

const app = express();
app.use(cors({ exposedHeaders: ["Location"] }));
app.use(express.json());

app.use("/", urlRoutes);

const PORT = process.env.PORT;

async function start() {
  await initSchema();
  await initProducer();
  app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
