import { Router } from 'express';
import { body } from 'express-validator';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventRegistrations,
} from '../controllers/eventController.js';
import { EVENT_CATEGORIES, EVENT_STATUSES } from '../models/Event.js';
import { protect, optionalAuth, requireRole } from '../middleware/auth.js';
import { ensureDbConnected, validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(ensureDbConnected);

const eventCreateValidators = [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3–120 characters.'),
  body('description')
    .trim()
    .isLength({ min: 15, max: 3000 })
    .withMessage('Description must be 15–3000 characters.'),
  body('category').isIn(EVENT_CATEGORIES).withMessage('Please choose a valid category.'),
  body('date').isISO8601().withMessage('Please provide a valid event date.'),
  body('startTime').trim().notEmpty().withMessage('Start time is required.'),
  body('endTime').optional().trim().isLength({ max: 20 }),
  body('venue').trim().isLength({ min: 2, max: 160 }).withMessage('Venue is required.'),
  body('organizer').trim().isLength({ min: 2, max: 120 }).withMessage('Organizer is required.'),
  body('capacity')
    .isInt({ min: 1, max: 10000 })
    .withMessage('Capacity must be a whole number between 1 and 10000.'),
  body('registrationDeadline')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Registration deadline must be a valid date.'),
  body('imageUrl')
    .optional({ checkFalsy: true })
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Image URL must start with http:// or https://'),
  body('status').optional().isIn(EVENT_STATUSES).withMessage('Invalid event status.'),
  body('featured').optional().isBoolean(),
];

const eventUpdateValidators = [
  body('title').optional().trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3–120 characters.'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 15, max: 3000 })
    .withMessage('Description must be 15–3000 characters.'),
  body('category').optional().isIn(EVENT_CATEGORIES).withMessage('Please choose a valid category.'),
  body('date').optional().isISO8601().withMessage('Please provide a valid event date.'),
  body('startTime').optional().trim().notEmpty().withMessage('Start time cannot be empty.'),
  body('endTime').optional().trim().isLength({ max: 20 }),
  body('venue').optional().trim().isLength({ min: 2, max: 160 }).withMessage('Venue is required.'),
  body('organizer').optional().trim().isLength({ min: 2, max: 120 }).withMessage('Organizer is required.'),
  body('capacity')
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage('Capacity must be a whole number between 1 and 10000.'),
  body('registrationDeadline')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Registration deadline must be a valid date.'),
  body('imageUrl')
    .optional({ checkFalsy: true })
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Image URL must start with http:// or https://'),
  body('status').optional().isIn(EVENT_STATUSES).withMessage('Invalid event status.'),
  body('featured').optional().isBoolean(),
];

// Public event browsing (with optional user context for registration state)
router.get('/', optionalAuth, getEvents);
router.get('/:id', optionalAuth, getEventById);

// Admin-only event management
router.post('/', protect, requireRole('admin'), eventCreateValidators, validateRequest, createEvent);
router.put('/:id', protect, requireRole('admin'), eventUpdateValidators, validateRequest, updateEvent);
router.delete('/:id', protect, requireRole('admin'), deleteEvent);
router.get('/:id/registrations', protect, requireRole('admin'), getEventRegistrations);

export default router;
