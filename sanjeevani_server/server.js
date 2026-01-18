require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const logger = require('./lib/logger');
const kafka = require('./lib/kafka');

const app = express();
app.use(cors());
app.use(bodyParser.json());
const db = require('./db');
const diagnosticRouter = require('./routes/diagnostic_centers');
app.use('/api/diagnostic-centers', diagnosticRouter);

app.get('/', (req, res) => {
  res.send('Sanjeevani Server is Running');
});

// Health check
app.get('/health', async (req, res) => {
  try {
    const mongoOk = true; // If server is running it should have attempted DB connect at startup
    const kafkaConfigured = !!(process.env.KAFKA_BROKERS && process.env.KAFKA_BROKERS.length);

    res.json({ status: 'ok', env: process.env.NODE_ENV || 'development', kafka: kafkaConfigured ? 'configured' : 'disabled', mongo: mongoOk });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

app.post('/blood-request', async (req, res) => {
  try {
    const { name, bloodGroup, hospital, contact, purpose, units } = req.body;
    logger.info('Received Blood Request: %o', req.body);

    // Persist locally and publish event to Kafka for downstream processing
    const saved = await db.BloodRequest.create({ name, bloodGroup, hospital, contact, purpose, units });

    // Publish asynchronously (don't block response on Kafka availability)
    kafka.publish('blood-requests', saved).catch(err => logger.warn('Kafka publish failed: %s', err.message));

    res.status(201).json({
      message: 'Blood request received and stored successfully!',
      data: saved,
    });
  } catch (err) {
    logger.error('Error saving blood request: %s', err.message);
    res.status(500).json({ message: 'Failed to save blood request' });
  }
});

// Booking endpoint for diagnostic appointments
app.post('/booking', async (req, res) => {
  try {
    const { name, contact, centerId, centerName, tests, total, appointmentDate } = req.body;
    logger.info('Received Booking: %o', req.body);

    const saved = await db.Booking.create({ name, contact, centerId, centerName, tests, total, appointmentDate });

    // Publish booking event
    kafka.publish('bookings', saved).catch(err => logger.warn('Kafka publish failed: %s', err.message));

    res.status(201).json({ message: 'Booking saved', data: saved });
  } catch (err) {
    logger.error('Error saving booking: %s', err.message);
    res.status(500).json({ message: 'Failed to save booking' });
  }
});

// List bookings (for testing)
app.get('/bookings', async (req, res) => {
  try {
    const bookings = await db.Booking.find().lean();
    res.json(bookings);
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
});

// List blood requests (for testing / e2e)
app.get('/blood-requests', async (req, res) => {
  try {
    const requests = await db.BloodRequest.find().lean();
    res.json(requests);
  } catch (err) {
    console.error('Error fetching blood requests:', err);
    res.status(500).json({ message: 'Failed to fetch blood requests' });
  }
});

module.exports = app;

if (require.main === module) {
  (async () => {
    try {
      await db.connect();
      await kafka.init();

      const PORT = process.env.PORT || 3000;
      const server = app.listen(PORT, () => logger.info(`✅ Server running on port ${PORT}`));

      const shutdown = async () => {
        logger.info('Shutting down server...');
        server.close(async () => {
          await kafka.stop();
          await db.stop();
          process.exit(0);
        });
      };

      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    } catch (err) {
      logger.error('Failed to start server: %s', err.message);
      process.exit(1);
    }
  })();
}
