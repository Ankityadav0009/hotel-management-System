import { api } from './api';

export type RoleMenuMap = {
  _id?: string;
  id?: string;
  role: string | { _id: string; name: string };
  menu: string | { _id: string; name: string; label: string };
  hasAccess?: boolean;
};

export async function listRoleMenuMaps(roleId?: string): Promise<RoleMenuMap[]> {
  const url = roleId ? `/api/rolemenumaps?role=${roleId}` : '/api/rolemenumaps';
  const data = await api.get(url);
  return data.map((map: any) => ({
    ...map,
    id: map._id,
  }));
}

export async function getMenusByRole(roleId: string): Promise<any[]> {
  const data = await api.get(`/api/rolemenumaps/by-role/${roleId}`);
  return data;
}

export async function createRoleMenuMap(map: Omit<RoleMenuMap, '_id' | 'id'>): Promise<RoleMenuMap> {
  const response = await api.post('/api/rolemenumaps', {
    ...map,
    role: typeof map.role === 'object' ? (map.role as any)._id : map.role,
    menu: typeof map.menu === 'object' ? (map.menu as any)._id : map.menu,
  });
  return {
    ...response,
    id: response._id,
  };
}

export async function updateRoleMenuMap(id: string, map: Partial<RoleMenuMap>): Promise<RoleMenuMap> {
  const response = await api.put(`/api/rolemenumaps/${id}`, map);
  return {
    ...response,
    id: response._id,
  };
}

export async function deleteRoleMenuMap(id: string): Promise<void> {
  await api.delete(`/api/rolemenumaps/${id}`);
}

export async function bulkUpdateRoleMenuMap(roleId: string, menuIds: string[]): Promise<RoleMenuMap[]> {
  const response = await api.post('/api/rolemenumaps/bulk', { roleId, menuIds });
  return response.map((map: any) => ({
    ...map,
    id: map._id,
  }));
}

