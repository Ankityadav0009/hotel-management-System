import { api } from './api';

export type RoomType = {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  basePrice: number;
  capacity: number;
  amenities: string[];
};

export async function listRoomTypes(): Promise<RoomType[]> {
  const data = await api.get('/api/roomtypes');
  return data;
}

export async function createRoomType(roomType: Omit<RoomType, '_id' | 'id'>): Promise<RoomType> {
  return api.post('/api/roomtypes', roomType);
}

export async function updateRoomType(id: string, roomType: Partial<RoomType>): Promise<RoomType> {
  return api.put(`/api/roomtypes/${id}`, roomType);
}

export async function deleteRoomType(id: string): Promise<void> {
  await api.delete(`/api/roomtypes/${id}`);
}

