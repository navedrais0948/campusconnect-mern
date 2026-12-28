import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';

export const signToken = (user) => {
  if (!env.jwtSecret) {
    throw new ApiError(
      500,
      'Server authentication is not configured (missing JWT_SECRET). Check backend/.env.'
    );
  }
  return jwt.sign({ id: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

export const verifyToken = (token) => {
  if (!env.jwtSecret) {
    throw new ApiError(
      500,
      'Server authentication is not configured (missing JWT_SECRET). Check backend/.env.'
    );
  }
  return jwt.verify(token, env.jwtSecret);
};
