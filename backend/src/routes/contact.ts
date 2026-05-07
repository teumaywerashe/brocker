import { Router } from 'express';
import { createContact, getContacts } from '../controllers/contactController';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/', (req, res) => { void createContact(req, res); });

router.get(
  '/:houseId',
  authenticate,
  requireRole(['owner']),
  (req, res) => { void getContacts(req as AuthRequest, res); }
);

export default router;
