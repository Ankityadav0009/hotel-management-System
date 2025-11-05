import { api } from './api';

export type Booking = {
  _id?: string;
  id?: string;
  room: string | { _id: string; roomNumber: string; roomType?: any };
  roomId?: string;
  guestName: string;
  guestEmail?: string;
  guestPhone?: string;
  checkIn: string | Date;
  checkOut: string | Date;
  guests?: number;
  totalPrice?: number;
  status: 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';
  bookingType?: 'normal' | 'future';
  createdAt?: string;
};

export async function listBookings(): Promise<Booking[]> {
  const data = await api.get('/api/bookings');
  return data.map((booking: any) => ({
    ...booking,
    id: booking._id,
    roomId: typeof booking.room === 'object' ? booking.room._id : booking.room,
    checkIn: typeof booking.checkIn === 'string' ? booking.checkIn : new Date(booking.checkIn).toISOString().split('T')[0],
    checkOut: typeof booking.checkOut === 'string' ? booking.checkOut : new Date(booking.checkOut).toISOString().split('T')[0],
    createdAt: booking.createdAt ? (typeof booking.createdAt === 'string' ? booking.createdAt.split('T')[0] : new Date(booking.createdAt).toISOString().split('T')[0]) : undefined,
  }));
}

export async function createBooking(booking: Omit<Booking, '_id' | 'id'>): Promise<Booking> {
  const response = await api.post('/api/bookings', {
    ...booking,
    room: typeof booking.room === 'object' ? (booking.room as any)._id : booking.room,
  });
  return {
    ...response,
    id: response._id,
    roomId: typeof response.room === 'object' ? response.room._id : response.room,
    checkIn: typeof response.checkIn === 'string' ? response.checkIn : new Date(response.checkIn).toISOString().split('T')[0],
    checkOut: typeof response.checkOut === 'string' ? response.checkOut : new Date(response.checkOut).toISOString().split('T')[0],
  };
}

export async function updateBooking(id: string, booking: Partial<Booking>): Promise<Booking> {
  const response = await api.put(`/api/bookings/${id}`, {
    ...booking,
    room: booking.room && typeof booking.room === 'object' ? (booking.room as any)._id : booking.room,
  });
  return {
    ...response,
    id: response._id,
    roomId: typeof response.room === 'object' ? response.room._id : response.room,
    checkIn: typeof response.checkIn === 'string' ? response.checkIn : new Date(response.checkIn).toISOString().split('T')[0],
    checkOut: typeof response.checkOut === 'string' ? response.checkOut : new Date(response.checkOut).toISOString().split('T')[0],
  };
}

export async function deleteBooking(id: string): Promise<void> {
  await api.delete(`/api/bookings/${id}`);
}

