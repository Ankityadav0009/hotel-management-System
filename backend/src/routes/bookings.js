import { Router } from 'express';
import { z } from 'zod';
import { Booking } from '../models/Booking.js';

const router = Router();

const bookingSchema = z.object({
  room: z.string().min(1),
  guestName: z.string().min(1),
  guestEmail: z.string().optional(),
  guestPhone: z.string().optional(),
  checkIn: z.string().transform((s) => new Date(s)),
  checkOut: z.string().transform((s) => new Date(s)),
  guests: z.number().int().min(1).default(1),
  totalPrice: z.number().min(0).default(0),
  status: z.enum(['confirmed', 'checked-in', 'checked-out', 'cancelled']).default('confirmed'),
  bookingType: z.enum(['normal', 'future']).default('normal'),
  hotel: z.string().min(1)
});

router.get('/', async (_req, res) => {
  const bookings = await Booking.find()
    .populate({ path: 'room', populate: ['roomType', 'hotel'] })
    .populate('hotel')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

router.post('/', async (req, res) => {
  const parsed = bookingSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const created = await Booking.create(parsed.data);
  res.status(201).json(created);
});

router.put('/:id', async (req, res) => {
  const parsed = bookingSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const updated = await Booking.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const deleted = await Booking.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;


