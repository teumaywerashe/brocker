import { Request, Response } from 'express';
import { z } from 'zod';
import Contact from '../models/Contact';
import Listing from '../models/Listing';
import { AuthRequest } from '../middleware/auth';

const contactSchema = z.object({
  houseId: z.string().min(1, 'houseId is required'),
  senderName: z.string().min(1, 'senderName is required'),
  message: z.string().min(1, 'message is required'),
  contactInfo: z.string().min(1, 'contactInfo is required'),
});

export async function createContact(req: Request, res: Response): Promise<void> {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    const first = parsed.error.errors[0];
    res.status(400).json({ error: first.message, field: first.path[0] });
    return;
  }
  const inquiry = await Contact.create(parsed.data);
  res.status(201).json(inquiry);
}

export async function getContacts(req: AuthRequest, res: Response): Promise<void> {
  const listing = await Listing.findById(req.params['houseId']);
  if (!listing) {
    res.status(404).json({ error: 'Listing not found' });
    return;
  }
  if (String(listing.ownerId) !== req.user!.id) {
    res.status(403).json({ error: 'Forbidden: you do not own this listing' });
    return;
  }
  const contacts = await Contact.find({ houseId: req.params['houseId'] }).lean();
  res.json(contacts);
}
