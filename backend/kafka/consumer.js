require("dotenv").config();
const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "url-shortener-analytics",
  brokers: [process.env.KAFKA_BROKER],
});

async function run() {
  const consumer = kafka.consumer({ groupId: "url-shortener-analytics" });
  await consumer.connect();
  await consumer.subscribe({ topic: "url-created" });
  await consumer.subscribe({ topic: "url-accessed" });

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      const value = message.value ? message.value.toString() : "";
      console.log(`[analytics] ${topic}: ${value}`);
    },
  });
}

run().catch((error) => {
  console.error("Kafka consumer error", error);
  process.exit(1);
});
