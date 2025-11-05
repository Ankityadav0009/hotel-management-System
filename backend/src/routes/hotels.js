import { Router } from 'express';
import { z } from 'zod';
import { Hotel } from '../models/Hotel.js';

const router = Router();

const hotelSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  city: z.string().optional().default(''),
  address: z.string().optional().default('')
});

router.get('/', async (_req, res) => {
  const hotels = await Hotel.find().sort({ createdAt: -1 });
  res.json(hotels);
});

router.post('/', async (req, res) => {
  const parsed = hotelSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const exists = await Hotel.findOne({ code: parsed.data.code });
  if (exists) return res.status(409).json({ error: 'Hotel code already exists' });
  const created = await Hotel.create(parsed.data);
  res.status(201).json(created);
});

router.put('/:id', async (req, res) => {
  const parsed = hotelSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const updated = await Hotel.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const deleted = await Hotel.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;


