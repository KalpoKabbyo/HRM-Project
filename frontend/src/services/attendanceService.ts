import api from '../api/axios';

export interface Attendance {
  id: number;
  employee_id: number;
  date: string;
  check_in: string | null;
  check_out: string | null;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY' | 'ON_LEAVE';
  work_hours: number;
  overtime_hours: number;
  notes: string | null;
  employee_name?: string;
}

export const attendanceService = {
  getMyAttendance: async (month?: number, year?: number) => {
    const params = { month, year };
    const response = await api.get<Attendance[]>('/attendance/me', { params });
    return response.data;
  },
  getTodayStatus: async () => {
    const response = await api.get<Attendance | null>('/attendance/today');
    return response.data;
  },
  clockIn: async () => {
    const response = await api.post<Attendance>('/attendance/clock-in');
    return response.data;
  },
  clockOut: async () => {
    const response = await api.post<Attendance>('/attendance/clock-out');
    return response.data;
  },
  getDailyAttendance: async (date?: string) => {
    const params = { target_date: date };
    const response = await api.get<{ attendance: Attendance, employee_name: string }[]>('/attendance/daily', { params });
    return response.data;
  }
};
