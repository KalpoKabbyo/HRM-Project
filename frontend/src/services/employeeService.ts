import api from '../api/axios';

export interface Employee {
  id: number;
  emp_id: string;
  name: string;
  age: number | null;
  email: string | null;
  phone: string | null;
  department_id: number | null;
  department_name: string | null;
  position: string | null;
  basic_salary: number | null;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';
  join_date: string | null;
}

export interface EmployeeCreate {
  emp_id: string;
  name: string;
  age?: number;
  email?: string;
  phone?: string;
  department_id?: number;
  position?: string;
  basic_salary?: number;
  status?: string;
  join_date?: string;
}

export const employeeService = {
  getAll: async (params?: { search?: string, department_id?: number, status?: string }) => {
    const response = await api.get<Employee[]>('/employees/', { params });
    return response.data;
  },
  getById: async (id: number) => {
    const response = await api.get<Employee>(`/employees/${id}`);
    return response.data;
  },
  create: async (data: EmployeeCreate) => {
    const response = await api.post<Employee>('/employees/', data);
    return response.data;
  },
  update: async (id: number, data: Partial<EmployeeCreate>) => {
    const response = await api.patch<Employee>(`/employees/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/employees/${id}`);
  }
};
