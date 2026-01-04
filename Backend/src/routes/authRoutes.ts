import { Router } from 'express';
import { login, signup, getCurrentUser } from '../controllers/authController.js';

const router = Router();

router.post('/login', login);
router.post('/signup', signup);
router.get('/me', getCurrentUser);

export default router;

