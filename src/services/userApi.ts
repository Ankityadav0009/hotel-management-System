import { api } from './api';

export type User = {
  _id?: string;
  id?: string;
  username: string;
  email?: string;
  password?: string;
  role?: string | { _id: string; name: string };
  hotel?: string | { _id: string; name: string } | null;
};

export async function listUsers(): Promise<User[]> {
  const data = await api.get('/api/users');
  return data.map((user: any) => ({
    ...user,
    id: user._id,
  }));
}

export async function createUser(user: Omit<User, '_id' | 'id'>): Promise<User> {
  const response = await api.post('/api/users', {
    ...user,
    role: typeof user.role === 'object' ? (user.role as any)._id : user.role,
    hotel: typeof user.hotel === 'object' ? (user.hotel as any)._id : user.hotel,
  });
  return {
    ...response,
    id: response._id,
  };
}

export async function updateUser(id: string, user: Partial<User>): Promise<User> {
  const response = await api.put(`/api/users/${id}`, {
    ...user,
    role: user.role && typeof user.role === 'object' ? (user.role as any)._id : user.role,
    hotel: user.hotel && typeof user.hotel === 'object' ? (user.hotel as any)._id : user.hotel,
  });
  return {
    ...response,
    id: response._id,
  };
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/api/users/${id}`);
}

