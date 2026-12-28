import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcementController.js';
import { ANNOUNCEMENT_CATEGORIES } from '../models/Announcement.js';
import { protect, requireRole } from '../middleware/auth.js';
import { ensureDbConnected, validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(ensureDbConnected);

router.get('/', getAnnouncements);
router.get('/:id', getAnnouncementById);

router.post(
  '/',
  protect,
  requireRole('admin'),
  [
    body('title').trim().isLength({ min: 3, max: 140 }).withMessage('Title must be 3–140 characters.'),
    body('content')
      .trim()
      .isLength({ min: 10, max: 3000 })
      .withMessage('Content must be 10–3000 characters.'),
    body('category')
      .optional()
      .isIn(ANNOUNCEMENT_CATEGORIES)
      .withMessage('Please select a valid announcement category.'),
    body('pinned').optional().isBoolean(),
    body('event').optional({ nullable: true, checkFalsy: true }).isString(),
  ],
  validateRequest,
  createAnnouncement
);

router.put(
  '/:id',
  protect,
  requireRole('admin'),
  [
    body('title').optional().trim().isLength({ min: 3, max: 140 }).withMessage('Title must be 3–140 characters.'),
    body('content')
      .optional()
      .trim()
      .isLength({ min: 10, max: 3000 })
      .withMessage('Content must be 10–3000 characters.'),
    body('category')
      .optional()
      .isIn(ANNOUNCEMENT_CATEGORIES)
      .withMessage('Please select a valid announcement category.'),
    body('pinned').optional().isBoolean(),
    body('event').optional({ nullable: true, checkFalsy: true }).isString(),
  ],
  validateRequest,
  updateAnnouncement
);

router.delete('/:id', protect, requireRole('admin'), deleteAnnouncement);

export default router;
