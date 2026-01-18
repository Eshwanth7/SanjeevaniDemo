/*
  Simple Kafka consumer worker that subscribes to topics and stores messages into MongoDB.
  Run this as a separate process: node workers/consumer.js
*/

require('dotenv').config();
const { Kafka } = require('kafkajs');
const logger = require('../lib/logger');
const db = require('../db');

const run = async () => {
  const brokers = (process.env.KAFKA_BROKERS || '').split(',').filter(b => b);
  if (brokers.length === 0) {
    logger.warn('No KAFKA_BROKERS configured, consumer will not start');
    process.exit(0);
  }

  await db.connect();

  const kafka = new Kafka({ clientId: process.env.KAFKA_CLIENT_ID || 'sanjeevani-consumer', brokers });
  const consumer = kafka.consumer({ groupId: process.env.KAFKA_CONSUMER_GROUP || 'sanjeevani-group' });

  await consumer.connect();

  const topics = ['blood-requests', 'bookings'];

  for (const topic of topics) {
    await consumer.subscribe({ topic, fromBeginning: true });
  }

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      try {
        const payload = JSON.parse(message.value.toString());
        logger.info('Consumed message from %s: %o', topic, payload);

        if (topic === 'blood-requests') {
          await db.BloodRequest.create(payload);
        } else if (topic === 'bookings') {
          await db.Booking.create(payload);
        }
      } catch (err) {
        logger.error('Error processing message: %s', err.message);
      }
    }
  });

  process.on('SIGINT', async () => {
    logger.info('Stopping consumer...');
    await consumer.disconnect();
    await db.stop();
    process.exit(0);
  });
};

run().catch(err => {
  logger.error('Consumer failed: %s', err.message);
  process.exit(1);
});
