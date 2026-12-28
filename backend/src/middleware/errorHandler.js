import { env } from '../config/env.js';

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = errors[0]?.message || 'Validation failed';
    details = errors;
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const keys = Object.keys(err.keyPattern || {});
    if (keys.includes('email')) {
      message = 'An account with this email address already exists.';
    } else if (keys.includes('event') && keys.includes('student')) {
      message = 'You are already registered for this event.';
    } else {
      message = `Duplicate value for ${keys.join(', ')}`;
    }
  }

  // JSON parse error from body parser
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload in request body.';
  }

  if (statusCode >= 500 && !err.isOperational && env.nodeEnv !== 'production') {
    console.error(`[Server Error${req.requestId ? ` reqId=${req.requestId}` : ''}]`, err);
  }

  const response = {
    success: false,
    message,
  };

  if (req.requestId && statusCode >= 500) response.requestId = req.requestId;
  if (details) response.errors = details;
  if (env.nodeEnv !== 'production' && statusCode >= 500 && !err.isOperational) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
