import { Router } from 'express';
import { z } from 'zod';
import { Room } from '../models/Room.js';

const router = Router();

const roomSchema = z.object({
  roomNumber: z.string().min(1),
  roomType: z.string().min(1),
  floor: z.number().int().optional(),
  status: z.enum(['available', 'occupied', 'maintenance']).optional(),
  hotel: z.string().min(1)
});

router.get('/', async (_req, res) => {
  const rooms = await Room.find().populate('roomType').populate('hotel').sort({ createdAt: -1 });
  res.json(rooms);
});

router.post('/', async (req, res) => {
  const parsed = roomSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const created = await Room.create(parsed.data);
  res.status(201).json(created);
});

router.put('/:id', async (req, res) => {
  const parsed = roomSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const updated = await Room.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const deleted = await Room.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;


