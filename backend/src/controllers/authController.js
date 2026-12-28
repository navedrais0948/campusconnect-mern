import User from '../models/User.js';
import Registration from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';

export const registerStudent = asyncHandler(async (req, res) => {
  const { name, email, password, studentId, department, year, phone } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  // Always force student role on public registration
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: 'student',
    studentId: studentId || '',
    department: department || '',
    year: year || '',
    phone: phone || '',
  });

  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Student account created successfully.',
    data: { token, user },
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.role !== 'student') {
    throw new ApiError(403, 'Please use the Admin Login portal for administrator accounts.');
  }

  const token = signToken(user);
  const safeUser = user.toJSON();

  res.json({
    success: true,
    message: 'Logged in successfully.',
    data: { token, user: safeUser },
  });
});

export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid administrator email or password.');
  }

  if (user.role !== 'admin') {
    throw new ApiError(403, 'Access denied. This portal is restricted to administrators.');
  }

  const token = signToken(user);
  const safeUser = user.toJSON();

  res.json({
    success: true,
    message: 'Admin login successful.',
    data: { token, user: safeUser },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  let stats = {};
  if (req.user.role === 'student') {
    const activeRegistrations = await Registration.countDocuments({
      student: req.user._id,
      status: 'registered',
    });
    const cancelledRegistrations = await Registration.countDocuments({
      student: req.user._id,
      status: 'cancelled',
    });
    stats = { activeRegistrations, cancelledRegistrations };
  }

  res.json({
    success: true,
    data: { user: req.user, stats },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'studentId', 'department', 'year', 'phone', 'bio'];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    returnDocument: 'after',
    runValidators: true,
  });

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});
