import api from '../api/axios';

export interface LeaveRequest {
  id: number;
  employee_id: number;
  leave_type: 'ANNUAL' | 'SICK' | 'MATERNITY' | 'PATERNITY' | 'UNPAID';
  start_date: string;
  end_date: string;
  reason: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
  employee_name?: string;
}

export interface LeaveBalance {
  annual: number;
  sick: number;
  used_annual: number;
  used_sick: number;
}

export const leaveService = {
  getMyLeaves: async () => {
    const response = await api.get<LeaveRequest[]>('/leaves/me');
    return response.data;
  },
  getMyBalance: async () => {
    const response = await api.get<LeaveBalance>('/leaves/me/balance');
    return response.data;
  },
  applyLeave: async (data: Partial<LeaveRequest>) => {
    const response = await api.post<LeaveRequest>('/leaves/', data);
    return response.data;
  },
  getPendingLeaves: async () => {
    const response = await api.get<{ leave: LeaveRequest, employee_name: string }[]>('/leaves/pending');
    return response.data;
  },
  updateStatus: async (id: number, status: 'APPROVED' | 'REJECTED') => {
    const response = await api.patch<LeaveRequest>(`/leaves/${id}/status`, { status });
    return response.data;
  }
};
