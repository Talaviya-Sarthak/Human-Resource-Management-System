import { Router } from 'express';
import {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveRequest,
  getLeaveBalance,
} from '../controllers/leaveController.js';

const router = Router();

router.get('/', getLeaveRequests);
router.post('/', createLeaveRequest);
router.put('/:id', updateLeaveRequest);
router.get('/balance', getLeaveBalance);

export default router;

