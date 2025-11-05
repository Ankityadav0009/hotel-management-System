import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true },
    roomType: { type: mongoose.Schema.Types.ObjectId, ref: 'RoomType', required: true },
    floor: { type: Number, default: 1 },
    status: { type: String, enum: ['available', 'occupied', 'maintenance'], default: 'available' },
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true }
  },
  { timestamps: true }
);

roomSchema.index({ hotel: 1, roomNumber: 1 }, { unique: true });

export const Room = mongoose.model('Room', roomSchema);


