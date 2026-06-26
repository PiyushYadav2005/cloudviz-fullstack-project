require('dotenv').config();
const http = require('http');

const app = require('./app');
const connectDB = require('./config/db');
const initSocket = require('./sockets/socket');
const { startScheduler } = require('./jobs/metricsPoller.job');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  await connectDB();

  const httpServer = http.createServer(app);
  const io = initSocket(httpServer);

  // Make io reachable from controllers (e.g. manual "refresh now" routes)
  // via req.app.get('io'), without a circular import.
  app.set('io', io);

  startScheduler(io);

  httpServer.listen(PORT, () => {
    logger.info(`CloudViz API listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });

  process.on('SIGTERM', () => {
    logger.info('SIGTERM received - shutting down gracefully.');
    httpServer.close(() => process.exit(0));
  });
}

bootstrap().catch((err) => {
  logger.error(`Failed to start CloudViz API: ${err.message}`);
  process.exit(1);
});
