import { Router } from 'express';
import {
  getDashboardStats,
  getStudents,
  getStudentRegistrations,
} from '../controllers/adminController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { ensureDbConnected } from '../middleware/validate.js';

const router = Router();

router.use(ensureDbConnected);
router.use(protect, requireRole('admin'));

router.get('/stats', getDashboardStats);
router.get('/students', getStudents);
router.get('/students/:id/registrations', getStudentRegistrations);

export default router;
