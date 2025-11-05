import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, default: '' },
    password: { type: String, default: '' },
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', default: null },
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', default: null }
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);

