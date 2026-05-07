import { Router } from 'express';
import {
  createListing,
  getListings,
  getListing,
  updateListing,
  deleteListing,
  updateStatus,
} from '../controllers/listingController';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { upload } from '../lib/cloudinary';

const router = Router();

router.get('/', (req, res) => { void getListings(req, res); });
router.get('/:id', (req, res) => { void getListing(req, res); });

router.post(
  '/',
  authenticate,
  requireRole(['owner']),
  upload.array('images', 10),
  (req, res) => { void createListing(req as AuthRequest, res); }
);

router.put(
  '/:id',
  authenticate,
  requireRole(['owner']),
  upload.array('images', 10),
  (req, res) => { void updateListing(req as AuthRequest, res); }
);

router.delete(
  '/:id',
  authenticate,
  requireRole(['owner']),
  (req, res) => { void deleteListing(req as AuthRequest, res); }
);

router.patch(
  '/:id/status',
  authenticate,
  requireRole(['owner']),
  (req, res) => { void updateStatus(req as AuthRequest, res); }
);

export default router;
