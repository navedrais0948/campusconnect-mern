import dotenv from 'dotenv';

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean),
};

export function validateEnv() {
  const warnings = [];
  if (!env.mongoUri) {
    warnings.push(
      'MONGODB_URI is not set. Copy backend/.env.example to backend/.env and add your MongoDB Atlas connection string.'
    );
  }
  if (!env.jwtSecret) {
    warnings.push(
      'JWT_SECRET is not set. Authentication tokens cannot be signed or verified until JWT_SECRET is configured in backend/.env.'
    );
  } else if (env.jwtSecret.length < 32 && env.nodeEnv === 'production') {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }

  if (warnings.length > 0) {
    if (env.nodeEnv === 'production' && (!env.mongoUri || !env.jwtSecret)) {
      throw new Error(`Missing required environment variables:\n- ${warnings.join('\n- ')}`);
    }
    console.warn('\n[CampusConnect Config Warnings]');
    warnings.forEach((msg) => console.warn(`  ! ${msg}`));
    console.warn('');
  }
}
