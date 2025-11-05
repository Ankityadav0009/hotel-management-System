import { api } from './api';

export type Room = {
  _id?: string;
  id?: string;
  roomNumber: string;
  roomType: string | { _id: string; name: string; basePrice: number };
  roomTypeId?: string;
  floor: number;
  status: 'available' | 'occupied' | 'maintenance';
  hotel: string | { _id: string; name: string };
};

export async function listRooms(): Promise<Room[]> {
  const data = await api.get('/api/rooms');
  return data.map((room: any) => ({
    ...room,
    id: room._id,
    roomTypeId: typeof room.roomType === 'object' ? room.roomType._id : room.roomType,
  }));
}

export async function createRoom(room: Omit<Room, '_id' | 'id'>): Promise<Room> {
  const response = await api.post('/api/rooms', room);
  return {
    ...response,
    id: response._id,
    roomTypeId: typeof response.roomType === 'object' ? response.roomType._id : response.roomType,
  };
}

export async function updateRoom(id: string, room: Partial<Room>): Promise<Room> {
  const response = await api.put(`/api/rooms/${id}`, room);
  return {
    ...response,
    id: response._id,
    roomTypeId: typeof response.roomType === 'object' ? response.roomType._id : response.roomType,
  };
}

export async function deleteRoom(id: string): Promise<void> {
  await api.delete(`/api/rooms/${id}`);
}

