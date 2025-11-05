import mongoose from 'mongoose';

const menuSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    label: { type: String, required: true },
    icon: { type: String, default: 'Menu' },
    route: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    parentMenu: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu', default: null },
    subMenus: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Menu' }]
  },
  { timestamps: true }
);

menuSchema.index({ order: 1 });

export const Menu = mongoose.model('Menu', menuSchema);

