import { Router } from 'express';
import { body } from 'express-validator';
import { rateLimit } from 'express-rate-limit';
import {
  registerStudent,
  loginUser,
  loginAdmin,
  getMe,
  updateProfile,
  changePassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { ensureDbConnected, validateRequest } from '../middleware/validate.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
});

router.use(ensureDbConnected);

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
    body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long.'),
    body('studentId').optional().trim().isLength({ max: 30 }),
    body('department').optional().trim().isLength({ max: 80 }),
    body('year')
      .optional()
      .isIn(['', '1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate', 'Faculty/Staff'])
      .withMessage('Please select a valid academic year.'),
    body('phone').optional().trim().isLength({ max: 20 }),
  ],
  validateRequest,
  registerStudent
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  loginUser
);

router.post(
  '/admin/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  loginAdmin
);

router.get('/me', protect, getMe);

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
    body('studentId').optional().trim().isLength({ max: 30 }),
    body('department').optional().trim().isLength({ max: 80 }),
    body('year')
      .optional()
      .isIn(['', '1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate', 'Faculty/Staff'])
      .withMessage('Please select a valid academic year.'),
    body('phone').optional().trim().isLength({ max: 20 }),
    body('bio').optional().trim().isLength({ max: 400 }).withMessage('Bio cannot exceed 400 characters.'),
  ],
  validateRequest,
  updateProfile
);

router.put(
  '/password',
  protect,
  authLimiter,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters long.')
      .custom((val, { req }) => val !== req.body.currentPassword)
      .withMessage('New password must be different from your current password.'),
  ],
  validateRequest,
  changePassword
);

export default router;
