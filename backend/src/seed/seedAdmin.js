import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

async function seedAdmin() {
  const mongoUri = process.env.MONGODB_URI;
  const name = process.env.SEED_ADMIN_NAME || 'CampusConnect Admin';
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!mongoUri) {
    console.error('Error: MONGODB_URI is missing in backend/.env');
    process.exit(1);
  }
  if (!email || !password) {
    console.error(
      'Error: Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in backend/.env before running seed:admin.'
    );
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('Error: SEED_ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });

    if (existing) {
      if (existing.role !== 'admin') {
        console.error(
          `Error: An account with email ${normalizedEmail} already exists with role "${existing.role}". Aborting.`
        );
        process.exit(1);
      }
      console.log(`Admin account already exists for ${normalizedEmail}. No changes made.`);
    } else {
      await User.create({
        name,
        email: normalizedEmail,
        password,
        role: 'admin',
        department: 'Administration',
      });
      console.log(`Created admin account for ${normalizedEmail}.`);
    }
  } catch (error) {
    console.error('Failed to seed admin:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
