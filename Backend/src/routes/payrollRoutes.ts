import { Router } from 'express';
import { getPayrollRecords, createPayrollRecord } from '../controllers/payrollController.js';

const router = Router();

router.get('/', getPayrollRecords);
router.post('/', createPayrollRecord);

export default router;

