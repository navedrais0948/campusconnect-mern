import { Router } from 'express';
import { getDashboardStats, getStudents } from '../controllers/adminController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { ensureDbConnected } from '../middleware/validate.js';

const router = Router();

router.use(ensureDbConnected);
router.use(protect, requireRole('admin'));

router.get('/stats', getDashboardStats);
router.get('/students', getStudents);

export default router;
