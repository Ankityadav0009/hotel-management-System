import mongoose from 'mongoose';

const hotelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true, index: true },
    city: { type: String, default: '' },
    address: { type: String, default: '' }
  },
  { timestamps: true }
);

export const Hotel = mongoose.model('Hotel', hotelSchema);


