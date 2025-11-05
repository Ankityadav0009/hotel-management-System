import { api } from './api';

export type Hotel = {
  _id?: string;
  id?: string; // compatibility with UI types
  name: string;
  code: string;
  city?: string;
  address?: string;
};

export async function listHotels(): Promise<Hotel[]> {
  const data = await api.get('/api/hotels');
  return data;
}

export async function createHotel(hotel: Omit<Hotel, '_id' | 'id'>): Promise<Hotel> {
  return api.post('/api/hotels', hotel);
}


