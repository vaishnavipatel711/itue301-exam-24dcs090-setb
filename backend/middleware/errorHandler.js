// Global error handler (registered LAST in server.js).
// Converts database errors into clean JSON. Never sends a stack trace.
const errorHandler = (err, req, res, next) => {
  // Mongoose validation failed (required, enum, min/max, match...)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: 'Validation failed', errors: messages });
  }

  // Duplicate key, e.g. email already registered
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({ success: false, message: `Duplicate value for ${field}` });
  }

  // Invalid ObjectId, e.g. /appointments/abc/cancel
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path}: ${err.value}` });
  }

  // Anything else. Log it on the server, send a safe message to the client
  console.error('Server error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : 'Internal server error',
  });
};

module.exports = errorHandler;