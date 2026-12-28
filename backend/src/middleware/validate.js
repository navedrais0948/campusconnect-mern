import { validationResult } from 'express-validator';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(new ApiError(400, formatted[0].message, formatted));
  }
  next();
};

export const ensureDbConnected = (_req, _res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new ApiError(
        503,
        'Database is not connected. Configure MONGODB_URI in backend/.env and restart the server.'
      )
    );
  }
  next();
};
