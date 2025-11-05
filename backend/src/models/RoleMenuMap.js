import mongoose from 'mongoose';

const roleMenuMapSchema = new mongoose.Schema(
  {
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
    menu: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu', required: true },
    hasAccess: { type: Boolean, default: true }
  },
  { timestamps: true }
);

roleMenuMapSchema.index({ role: 1, menu: 1 }, { unique: true });

export const RoleMenuMap = mongoose.model('RoleMenuMap', roleMenuMapSchema);

