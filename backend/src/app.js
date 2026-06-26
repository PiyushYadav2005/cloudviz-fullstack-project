const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const rateLimiter = require('./middleware/rateLimiter');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const serverRoutes = require('./routes/server.routes');
const metricsRoutes = require('./routes/metrics.routes');
const alertRoutes = require('./routes/alert.routes');
const thresholdRoutes = require('./routes/threshold.routes');
const recommendationRoutes = require('./routes/recommendation.routes');

const app = express();

// ----- Global middleware -----
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use('/api', rateLimiter);

// ----- Health check -----
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'CloudViz API is healthy', timestamp: new Date().toISOString() });
});

// ----- Feature routes (component-based: one router per domain) -----
app.use('/api/servers', serverRoutes);
app.use('/api/metrics', metricsRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/thresholds', thresholdRoutes);
app.use('/api/recommendations', recommendationRoutes);

// ----- 404 + error handling (always last) -----
app.use(notFound);
app.use(errorHandler);

module.exports = app;
