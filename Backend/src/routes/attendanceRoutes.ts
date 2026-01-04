import { Router } from 'express';
import { getAttendance, checkIn, checkOut } from '../controllers/attendanceController.js';

const router = Router();

router.get('/', getAttendance);
router.post('/checkin', checkIn);
router.post('/checkout', checkOut);

export default router;

