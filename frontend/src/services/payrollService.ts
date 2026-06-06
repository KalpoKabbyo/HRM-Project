import api from '../api/axios';

export interface PayrollRecord {
  id: number;
  employee_id: number;
  month: number;
  year: number;
  basic_salary: number;
  overtime_pay: number;
  bonus: number;
  deductions: number;
  tax_amount: number;
  net_salary: number;
  is_paid: boolean;
  processed_at: string;
  employee_name?: string;
}

export const payrollService = {
  getMyPayslips: async () => {
    const response = await api.get<PayrollRecord[]>('/payroll/me');
    return response.data;
  },
  processMonthly: async (month: number, year: number) => {
    const response = await api.post<PayrollRecord[]>('/payroll/process', { month, year });
    return response.data;
  },
  getReport: async (month: number, year: number) => {
    const params = { month, year };
    const response = await api.get<{ payroll: PayrollRecord, employee_name: string }[]>('/payroll/report', { params });
    return response.data;
  }
};
