const { Kafka } = require('kafkajs');
const logger = require('./logger');

let kafka = null;
let producer = null;
let consumer = null;

const init = async () => {
  const brokers = (process.env.KAFKA_BROKERS || '').split(',').filter(b => b);
  const clientId = process.env.KAFKA_CLIENT_ID || 'sanjeevani-server';

  if (brokers.length === 0) {
    logger.warn('KAFKA_BROKERS not configured, skipping Kafka init');
    return;
  }

  kafka = new Kafka({ clientId, brokers });
  producer = kafka.producer();

  try {
    await producer.connect();
    logger.info('Kafka producer connected');
  } catch (err) {
    logger.error('Failed to connect Kafka producer: %s', err.message);
    producer = null;
  }
};

const publish = async (topic, message) => {
  if (!producer) {
    logger.warn('Kafka producer not available, message not published to topic %s', topic);
    return;
  }

  try {
    await producer.send({
      topic,
      messages: [{ value: JSON.stringify(message) }],
    });
    logger.info('Published message to Kafka topic %s', topic);
  } catch (err) {
    logger.error('Failed to publish to Kafka topic %s: %s', topic, err.message);
  }
};

const stop = async () => {
  try {
    if (producer) await producer.disconnect();
  } catch (err) {
    logger.warn('Error disconnecting Kafka producer: %s', err.message);
  }
};

module.exports = { init, publish, stop };
