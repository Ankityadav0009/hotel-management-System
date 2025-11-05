import { Router } from 'express';
import { z } from 'zod';
import { Employee } from '../models/Employee.js';

const router = Router();

const employeeSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  hotel: z.string().optional()
});

router.get('/', async (_req, res) => {
  const employees = await Employee.find().populate('hotel').sort({ createdAt: -1 });
  res.json(employees);
});

router.post('/', async (req, res) => {
  const parsed = employeeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const created = await Employee.create(parsed.data);
  const populated = await Employee.findById(created._id).populate('hotel');
  res.status(201).json(populated);
});

router.put('/:id', async (req, res) => {
  const parsed = employeeSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const updated = await Employee.findByIdAndUpdate(req.params.id, parsed.data, { new: true }).populate('hotel');
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const deleted = await Employee.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;

