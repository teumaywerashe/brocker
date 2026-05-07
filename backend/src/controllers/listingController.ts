import { Request, Response } from 'express';
import { z } from 'zod';
import Listing from '../models/Listing';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { uploadToCloudinary } from '../lib/cloudinary';
import { parseMapUrl } from '../lib/parseMapUrl';

// Base text fields — lat/lng come from mapUrl, images come from uploaded files
const listingBodySchema = z.object({
  title: z.string().min(1, 'title is required'),
  description: z.string().min(1, 'description is required'),
  price: z.preprocess(Number, z.number({ invalid_type_error: 'price must be a number' }).min(0)),
  locationName: z.string().min(1, 'locationName is required'),
  mapUrl: z.string().min(1, 'mapUrl is required'),
  size: z.preprocess(Number, z.number({ invalid_type_error: 'size must be a number' }).min(0)),
});

const statusSchema = z.object({
  status: z.enum(['available', 'rented'], { message: 'status must be "available" or "rented"' }),
});

/** Upload all files in req.files to Cloudinary and return their URLs */
async function uploadFiles(req: Request): Promise<string[]> {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) return [];
  return Promise.all(files.map(f => uploadToCloudinary(f.buffer)));
}

export async function createListing(req: AuthRequest, res: Response): Promise<void> {
  const parsed = listingBodySchema.safeParse(req.body);
  if (!parsed.success) {
    const first = parsed.error.errors[0];
    res.status(400).json({ error: first.message, field: first.path[0] });
    return;
  }

  const coords = parseMapUrl(parsed.data.mapUrl);
  if (!coords) {
    res.status(400).json({ error: 'Could not extract coordinates from the map URL. Paste a Google Maps link or "lat,lng".', field: 'mapUrl' });
    return;
  }

  const images = await uploadFiles(req);

  const listing = await Listing.create({
    title: parsed.data.title,
    description: parsed.data.description,
    price: parsed.data.price,
    locationName: parsed.data.locationName,
    latitude: coords.latitude,
    longitude: coords.longitude,
    size: parsed.data.size,
    images,
    ownerId: req.user!.id,
    status: 'available',
  });
  res.status(201).json(listing);
}

export async function getListings(req: Request, res: Response): Promise<void> {
  const {
    page = '1',
    pageSize = '12',
    priceMin,
    priceMax,
    location,
    size,
    status,
    keyword,
    sortBy,
    owner,
  } = req.query as Record<string, string | undefined>;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filter: Record<string, any> = {};

  if (priceMin !== undefined || priceMax !== undefined) {
    filter.price = {};
    if (priceMin !== undefined) filter.price.$gte = Number(priceMin);
    if (priceMax !== undefined) filter.price.$lte = Number(priceMax);
  }
  if (location) filter.locationName = { $regex: location, $options: 'i' };
  if (size !== undefined) filter.size = Number(size);
  if (status) filter.status = status;
  if (keyword) filter.$or = [
    { title: { $regex: keyword, $options: 'i' } },
    { description: { $regex: keyword, $options: 'i' } },
  ];
  if (owner === 'me' && (req as AuthRequest).user) {
    filter.ownerId = (req as AuthRequest).user!.id;
  }

  const sort: Record<string, 1 | -1> =
    sortBy === 'price' ? { price: 1 } : { createdAt: -1 };

  const pageNum = Math.max(1, parseInt(page, 10));
  const pageSizeNum = Math.max(1, Math.min(100, parseInt(pageSize, 10)));
  const skip = (pageNum - 1) * pageSizeNum;

  const [listings, total] = await Promise.all([
    Listing.find(filter).sort(sort).skip(skip).limit(pageSizeNum).lean(),
    Listing.countDocuments(filter),
  ]);

  res.json({ listings, total, page: pageNum, pageSize: pageSizeNum });
}

export async function getListing(req: Request, res: Response): Promise<void> {
  const listing = await Listing.findById(req.params['id']).lean();
  if (!listing) {
    res.status(404).json({ error: 'Listing not found' });
    return;
  }
  const owner = await User.findById(listing.ownerId).lean();
  res.json({ ...listing, owner: owner ? { name: owner.name, phone: owner.phone } : null });
}

export async function updateListing(req: AuthRequest, res: Response): Promise<void> {
  const listing = await Listing.findById(req.params['id']);
  if (!listing) {
    res.status(404).json({ error: 'Listing not found' });
    return;
  }
  if (String(listing.ownerId) !== req.user!.id) {
    res.status(403).json({ error: 'Forbidden: you do not own this listing' });
    return;
  }

  const textFields = ['title', 'description', 'price', 'locationName', 'size'];
  for (const key of textFields) {
    if (req.body[key] !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (listing as any)[key] = key === 'price' || key === 'size' ? Number(req.body[key]) : req.body[key];
    }
  }

  // Update coordinates if a new mapUrl is provided
  if (req.body.mapUrl) {
    const coords = parseMapUrl(req.body.mapUrl as string);
    if (!coords) {
      res.status(400).json({ error: 'Could not extract coordinates from the map URL.', field: 'mapUrl' });
      return;
    }
    listing.latitude = coords.latitude;
    listing.longitude = coords.longitude;
  }

  // Append newly uploaded images (keep existing ones)
  const newImages = await uploadFiles(req);
  if (newImages.length > 0) {
    listing.images = [...listing.images, ...newImages];
  }

  listing.updatedAt = new Date();
  await listing.save();
  res.json(listing);
}

export async function deleteListing(req: AuthRequest, res: Response): Promise<void> {
  const listing = await Listing.findById(req.params['id']);
  if (!listing) {
    res.status(404).json({ error: 'Listing not found' });
    return;
  }
  if (String(listing.ownerId) !== req.user!.id) {
    res.status(403).json({ error: 'Forbidden: you do not own this listing' });
    return;
  }
  await listing.deleteOne();
  res.status(204).send();
}

export async function updateStatus(req: AuthRequest, res: Response): Promise<void> {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0].message });
    return;
  }
  const listing = await Listing.findById(req.params['id']);
  if (!listing) {
    res.status(404).json({ error: 'Listing not found' });
    return;
  }
  if (String(listing.ownerId) !== req.user!.id) {
    res.status(403).json({ error: 'Forbidden: you do not own this listing' });
    return;
  }
  listing.status = parsed.data.status;
  listing.updatedAt = new Date();
  await listing.save();
  res.json(listing);
}
