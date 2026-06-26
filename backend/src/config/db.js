const mongoose = require('mongoose');
const logger = require('../utils/logger');

/**
 * Establishes the MongoDB connection using Mongoose.
 * Retries with backoff on initial failure so the API container
 * can start before the database is fully up (common in docker-compose).
 */
async function connectDB(retries = 5, delayMs = 3000) {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cloudviz';

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      mongoose.set('strictQuery', true);
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000,
      });
      logger.info(`MongoDB connected -> ${mongoose.connection.host}/${mongoose.connection.name}`);
      return mongoose.connection;
    } catch (err) {
      logger.error(`MongoDB connection attempt ${attempt}/${retries} failed: ${err.message}`);
      if (attempt === retries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  return null;
}

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  logger.error(`MongoDB error: ${err.message}`);
});

module.exports = connectDB;
