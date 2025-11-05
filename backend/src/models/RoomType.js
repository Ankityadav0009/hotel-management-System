import mongoose from 'mongoose';

const roomTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    basePrice: { type: Number, required: true },
    capacity: { type: Number, required: true, min: 1 },
    amenities: { type: [String], default: [] }
  },
  { timestamps: true }
);

export const RoomType = mongoose.model('RoomType', roomTypeSchema);


