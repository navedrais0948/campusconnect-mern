import { Router } from 'express';
import {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
} from '../controllers/registrationController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { ensureDbConnected } from '../middleware/validate.js';

const router = Router();

router.use(ensureDbConnected);
router.use(protect);

router.get('/my', requireRole('student'), getMyRegistrations);
router.post('/:eventId', requireRole('student'), registerForEvent);
router.delete('/:registrationId', cancelRegistration);

export default router;
