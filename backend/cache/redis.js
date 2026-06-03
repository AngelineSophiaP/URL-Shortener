const Redis = require("ioredis");

const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: Number(process.env.REDIS_PORT),
});

redis.on("error", (error) => {
  console.error("Redis error", error);
});

module.exports = redis;
