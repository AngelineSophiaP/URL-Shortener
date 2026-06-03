const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "url-shortener",
  brokers: [process.env.KAFKA_BROKER],
});

const producer = kafka.producer();
let initialized = false;

async function initProducer() {
  if (!initialized) {
    await producer.connect();
    initialized = true;
  }
}

async function publishEvent(topic, payload) {
  if (!initialized) {
    await initProducer();
  }
  await producer.send({
    topic,
    messages: [{ value: JSON.stringify(payload) }],
  });
}

module.exports = {
  initProducer,
  publishEvent,
};
