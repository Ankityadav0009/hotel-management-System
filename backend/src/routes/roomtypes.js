import { Router } from 'express';
import { z } from 'zod';
import { RoomType } from '../models/RoomType.js';

const router = Router();

const roomTypeSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  basePrice: z.number().min(0),
  capacity: z.number().int().min(1),
  amenities: z.array(z.string()).optional()
});

router.get('/', async (_req, res) => {
  const roomTypes = await RoomType.find().sort({ createdAt: -1 });
  res.json(roomTypes);
});

router.post('/', async (req, res) => {
  const parsed = roomTypeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const created = await RoomType.create(parsed.data);
  res.status(201).json(created);
});

router.put('/:id', async (req, res) => {
  const parsed = roomTypeSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const updated = await RoomType.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const deleted = await RoomType.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;

