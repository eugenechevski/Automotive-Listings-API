const { logger } = require('../utils/logger');

const notFound = (req, res, next) => {
  res.status(404).json({ message: 'Route not found' });
};

// Centralized error handler to avoid leaking internal errors to clients
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  logger.error(message, err);

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};

module.exports = {
  notFound,
  errorHandler,
};
