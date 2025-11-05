import { Router } from 'express';
import { z } from 'zod';
import { Role } from '../models/Role.js';

const router = Router();

const roleSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional()
});

router.get('/', async (_req, res) => {
  const roles = await Role.find().sort({ createdAt: -1 });
  res.json(roles);
});

router.post('/', async (req, res) => {
  const parsed = roleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const created = await Role.create(parsed.data);
  res.status(201).json(created);
});

router.put('/:id', async (req, res) => {
  const parsed = roleSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const updated = await Role.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const deleted = await Role.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;

