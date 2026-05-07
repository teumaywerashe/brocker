import { Router } from 'express';
import { register, login, me } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/register', (req, res) => { void register(req, res); });
router.post('/login', (req, res) => { void login(req, res); });
router.get('/me', authenticate, (req, res) => { void me(req as Parameters<typeof me>[0], res); });

export default router;
