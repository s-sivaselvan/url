const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const { generalLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/error');

// Import Routes
const authRoutes = require('./routes/auth');
const urlRoutes = require('./routes/url');
const analyticsRoutes = require('./routes/analytics');
const statsRoutes = require('./routes/stats');
const redirectRoutes = require('./routes/redirect');

const app = express();

// Set security HTTP headers
app.use(helmet({
  contentSecurityPolicy: false, // Turn off for simpler local testing if needed
}));

// Enable CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Sanitize data against NoSQL injection
app.use(mongoSanitize());

// Apply rate limiting to all /api routes
app.use('/api', generalLimiter);

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/url', urlRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/stats', statsRoutes);

// Main redirection route (must be mounted at root and placed last)
app.use('/', redirectRoutes);

// Centralized error handling
app.use(errorHandler);

module.exports = app;
