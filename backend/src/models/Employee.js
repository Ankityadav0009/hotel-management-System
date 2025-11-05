import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', default: null }
  },
  { timestamps: true }
);

export const Employee = mongoose.model('Employee', employeeSchema);

