import { Router } from 'express';
import { z } from 'zod';
import { Menu } from '../models/Menu.js';

const router = Router();

const menuSchema = z.object({
  name: z.string().min(1),
  label: z.string().min(1),
  icon: z.string().optional(),
  route: z.string().optional(),
  order: z.number().int().optional(),
  isActive: z.boolean().optional(),
  parentMenu: z.string().optional(),
});

router.get('/', async (_req, res) => {
  const menus = await Menu.find()
    .populate('parentMenu')
    .populate('subMenus')
    .sort({ order: 1, createdAt: 1 });
  res.json(menus);
});

router.get('/tree', async (_req, res) => {
  const allMenus = await Menu.find({ isActive: true })
    .populate('parentMenu')
    .sort({ order: 1 });
  
  // Build tree structure
  const menuTree = allMenus
    .filter(menu => !menu.parentMenu || (typeof menu.parentMenu === 'object' && !menu.parentMenu))
    .map(parent => {
      const parentObj = parent.toObject();
      const subMenus = allMenus
        .filter(menu => {
          if (!menu.parentMenu) return false;
          const parentId = typeof menu.parentMenu === 'object' ? menu.parentMenu._id.toString() : menu.parentMenu.toString();
          return parentId === parent._id.toString();
        })
        .map(sub => {
          const subObj = sub.toObject();
          delete subObj.parentMenu; // Remove nested parentMenu from submenu
          return subObj;
        });
      
      return {
        ...parentObj,
        parentMenu: null,
        subMenus: subMenus.length > 0 ? subMenus : []
      };
    });
  
  res.json(menuTree);
});

router.post('/', async (req, res) => {
  const parsed = menuSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  
  const created = await Menu.create(parsed.data);
  
  // If this is a submenu, update parent menu
  if (parsed.data.parentMenu) {
    await Menu.findByIdAndUpdate(parsed.data.parentMenu, {
      $addToSet: { subMenus: created._id }
    });
  }
  
  const populated = await Menu.findById(created._id)
    .populate('parentMenu')
    .populate('subMenus');
  
  res.status(201).json(populated);
});

router.put('/:id', async (req, res) => {
  const parsed = menuSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  
  const oldMenu = await Menu.findById(req.params.id);
  if (!oldMenu) return res.status(404).json({ error: 'Not found' });
  
  const updated = await Menu.findByIdAndUpdate(req.params.id, parsed.data, { new: true })
    .populate('parentMenu')
    .populate('subMenus');
  
  // Handle parent menu changes
  if (parsed.data.parentMenu !== undefined) {
    if (oldMenu.parentMenu) {
      await Menu.findByIdAndUpdate(oldMenu.parentMenu, {
        $pull: { subMenus: req.params.id }
      });
    }
    if (parsed.data.parentMenu) {
      await Menu.findByIdAndUpdate(parsed.data.parentMenu, {
        $addToSet: { subMenus: req.params.id }
      });
    }
  }
  
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const menu = await Menu.findById(req.params.id);
  if (!menu) return res.status(404).json({ error: 'Not found' });
  
  // Remove from parent's subMenus
  if (menu.parentMenu) {
    await Menu.findByIdAndUpdate(menu.parentMenu, {
      $pull: { subMenus: req.params.id }
    });
  }
  
  // Delete all submenus
  if (menu.subMenus && menu.subMenus.length > 0) {
    await Menu.deleteMany({ _id: { $in: menu.subMenus } });
  }
  
  await Menu.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;

