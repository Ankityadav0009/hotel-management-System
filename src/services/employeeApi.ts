import { api } from './api';

export type Employee = {
  _id?: string;
  id?: string;
  name: string;
  role: string;
  email?: string;
  phone?: string;
  hotel?: string | { _id: string; name: string };
};

export async function listEmployees(): Promise<Employee[]> {
  const data = await api.get('/api/employees');
  return data.map((emp: any) => ({
    ...emp,
    id: emp._id,
  }));
}

export async function createEmployee(employee: Omit<Employee, '_id' | 'id'>): Promise<Employee> {
  const response = await api.post('/api/employees', employee);
  return {
    ...response,
    id: response._id,
  };
}

export async function updateEmployee(id: string, employee: Partial<Employee>): Promise<Employee> {
  const response = await api.put(`/api/employees/${id}`, employee);
  return {
    ...response,
    id: response._id,
  };
}

export async function deleteEmployee(id: string): Promise<void> {
  await api.delete(`/api/employees/${id}`);
}

