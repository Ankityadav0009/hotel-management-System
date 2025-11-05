import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';

const router = Router();

const userSchema = z.object({
  username: z.string().min(1),
  email: z.string().email().optional(),
  password: z.string().optional(),
  role: z.string().optional(),
  hotel: z.string().optional()
});

router.get('/', async (_req, res) => {
  const users = await User.find().populate('role').populate('hotel').sort({ createdAt: -1 });
  res.json(users);
});

router.post('/', async (req, res) => {
  const parsed = userSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const created = await User.create(parsed.data);
  const populated = await User.findById(created._id).populate('role').populate('hotel');
  res.status(201).json(populated);
});

router.put('/:id', async (req, res) => {
  const parsed = userSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const updated = await User.findByIdAndUpdate(req.params.id, parsed.data, { new: true }).populate('role').populate('hotel');
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const deleted = await User.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;

