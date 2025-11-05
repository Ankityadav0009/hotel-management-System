import { Router } from 'express';
import { z } from 'zod';
import { RoleMenuMap } from '../models/RoleMenuMap.js';

const router = Router();

const roleMenuMapSchema = z.object({
  role: z.string().min(1),
  menu: z.string().min(1),
  hasAccess: z.boolean().optional()
});

router.get('/', async (req, res) => {
  const { role } = req.query;
  const query = role ? { role } : {};
  const maps = await RoleMenuMap.find(query)
    .populate('role')
    .populate('menu')
    .sort({ createdAt: -1 });
  res.json(maps);
});

router.get('/by-role/:roleId', async (req, res) => {
  const maps = await RoleMenuMap.find({ role: req.params.roleId, hasAccess: true })
    .populate('menu')
    .sort({ createdAt: -1 });
  res.json(maps.map(m => m.menu));
});

router.post('/', async (req, res) => {
  const parsed = roleMenuMapSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  
  // Check if mapping already exists
  const existing = await RoleMenuMap.findOne({
    role: parsed.data.role,
    menu: parsed.data.menu
  });
  
  if (existing) {
    const updated = await RoleMenuMap.findByIdAndUpdate(
      existing._id,
      { hasAccess: parsed.data.hasAccess ?? true },
      { new: true }
    ).populate('role').populate('menu');
    return res.json(updated);
  }
  
  const created = await RoleMenuMap.create(parsed.data);
  const populated = await RoleMenuMap.findById(created._id)
    .populate('role')
    .populate('menu');
  res.status(201).json(populated);
});

router.put('/:id', async (req, res) => {
  const parsed = roleMenuMapSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  
  const updated = await RoleMenuMap.findByIdAndUpdate(req.params.id, parsed.data, { new: true })
    .populate('role')
    .populate('menu');
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const deleted = await RoleMenuMap.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

// Bulk update for role menu mapping
router.post('/bulk', async (req, res) => {
  const { roleId, menuIds } = req.body;
  
  if (!roleId || !Array.isArray(menuIds)) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  
  // Remove all existing mappings for this role
  await RoleMenuMap.deleteMany({ role: roleId });
  
  // Create new mappings
  const mappings = menuIds.map(menuId => ({
    role: roleId,
    menu: menuId,
    hasAccess: true
  }));
  
  await RoleMenuMap.insertMany(mappings);
  
  const updated = await RoleMenuMap.find({ role: roleId })
    .populate('menu')
    .sort({ createdAt: -1 });
  
  res.json(updated);
});

export default router;

