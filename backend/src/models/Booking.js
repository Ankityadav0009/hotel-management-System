import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    guestName: { type: String, required: true },
    guestEmail: { type: String, default: '' },
    guestPhone: { type: String, default: '' },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, default: 1 },
    totalPrice: { type: Number, default: 0 },
    status: { type: String, enum: ['confirmed', 'checked-in', 'checked-out', 'cancelled'], default: 'confirmed' },
    bookingType: { type: String, enum: ['normal', 'future'], default: 'normal' },
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true }
  },
  { timestamps: true }
);

bookingSchema.index({ room: 1, checkIn: 1, checkOut: 1 });

export const Booking = mongoose.model('Booking', bookingSchema);


