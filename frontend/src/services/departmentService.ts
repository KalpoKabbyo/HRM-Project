import api from '../api/axios';

export interface Department {
  id: number;
  name: string;
  description: string;
  manager_id: number | null;
  employee_count: number;
}

export interface DepartmentCreate {
  name: string;
  description?: string;
  manager_id?: number;
}

export const departmentService = {
  getAll: async () => {
    const response = await api.get<Department[]>('/departments/');
    return response.data;
  },
  create: async (data: DepartmentCreate) => {
    const response = await api.post<Department>('/departments/', data);
    return response.data;
  },
  update: async (id: number, data: Partial<DepartmentCreate>) => {
    const response = await api.patch<Department>(`/departments/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/departments/${id}`);
  }
};
