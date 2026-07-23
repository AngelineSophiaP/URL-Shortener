require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "url-shortener-analytics",
  brokers: [process.env.KAFKA_BROKER],
});

const LOG_DIR = path.join(__dirname, "..", "logs");
const LOG_FILE = path.join(LOG_DIR, "activity.log");

function ensureLogDirectory() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

async function writeLog(entry) {
  ensureLogDirectory();
  await fs.promises.appendFile(LOG_FILE, `${entry}\n`, "utf8");
}

async function run() {
  ensureLogDirectory();
  await writeLog(
    `[startup] Kafka consumer started at ${new Date().toISOString()}`,
  );

  const consumer = kafka.consumer({ groupId: "url-shortener-analytics" });
  await consumer.connect();
  await consumer.subscribe({ topic: "url-created" });
  await consumer.subscribe({ topic: "url-accessed" });

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      const payload = message.value ? message.value.toString() : "";
      const timestamp = new Date().toISOString();
      const logEntry = `[${timestamp}] [${topic}] ${payload}`;

      console.log(logEntry);
      await writeLog(logEntry);
    },
  });
}

run().catch((error) => {
  const errorEntry = `[error] ${new Date().toISOString()} ${error.message}`;
  console.error(errorEntry);
  ensureLogDirectory();
  fs.appendFileSync(LOG_FILE, `${errorEntry}\n`, "utf8");
  process.exit(1);
});
