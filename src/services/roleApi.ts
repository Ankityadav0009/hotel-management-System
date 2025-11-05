import { api } from './api';

export type Role = {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
};

export async function listRoles(): Promise<Role[]> {
  const data = await api.get('/api/roles');
  return data.map((role: any) => ({
    ...role,
    id: role._id,
  }));
}

export async function createRole(role: Omit<Role, '_id' | 'id'>): Promise<Role> {
  const response = await api.post('/api/roles', role);
  return {
    ...response,
    id: response._id,
  };
}

export async function updateRole(id: string, role: Partial<Role>): Promise<Role> {
  const response = await api.put(`/api/roles/${id}`, role);
  return {
    ...response,
    id: response._id,
  };
}

export async function deleteRole(id: string): Promise<void> {
  await api.delete(`/api/roles/${id}`);
}

