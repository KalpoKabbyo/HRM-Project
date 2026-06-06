import React, { useState, useEffect } from 'react';
import { payrollService, PayrollRecord } from '../services/payrollService';
import { CreditCard, DollarSign, Calculator, Download, Loader2, CheckCircle2, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Payroll: React.FC = () => {
  const [records, setRecords] = useState<{ payroll: PayrollRecord, employee_name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const { user } = useAuth();
  const canManage = user?.role === 'SUPER_ADMIN' || user?.role === 'HR_MANAGER';

  useEffect(() => {
    fetchReport();
  }, [month, year]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const data = await payrollService.getReport(month, year);
      setRecords(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async () => {
    if (window.confirm(`Process payroll for ${month}/${year}? This will calculate salaries for all active employees.`)) {
      try {
        setProcessing(true);
        await payrollService.processMonthly(month, year);
        fetchReport();
      } catch (err) {
        alert('Failed to process payroll');
      } finally {
        setProcessing(false);
      }
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Payroll Management</h1>
          <p className="text-gray-500">Calculate salaries, overtime, and generate monthly reports</p>
        </div>
        {canManage && (
          <button
            onClick={handleProcess}
            disabled={processing}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center transition-all disabled:opacity-50 shadow-md"
          >
            {processing ? <Loader2 className="animate-spin mr-2" /> : <Calculator className="w-4 h-4 mr-2" />}
            Process {month}/{year}
          </button>
        )}
      </div>

      {/* Period Selector */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-8 flex space-x-4 border border-gray-100">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-gray-400 uppercase">Month</span>
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="border-none bg-gray-50 rounded-lg text-sm font-bold p-2 focus:ring-0">
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-gray-400 uppercase">Year</span>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="border-none bg-gray-50 rounded-lg text-sm font-bold p-2 focus:ring-0">
            {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Summary Stat */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase mb-2">Processed Count</p>
          <p className="text-3xl font-black text-gray-800">{records.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase mb-2">Total Net Payout</p>
          <div className="flex items-baseline">
            <p className="text-3xl font-black text-emerald-600">
              ${records.reduce((sum, r) => sum + r.payroll.net_salary, 0).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase mb-2">Total Overtime Pay</p>
          <p className="text-3xl font-black text-indigo-600">
            ${records.reduce((sum, r) => sum + r.payroll.overtime_pay, 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Payroll Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-[10px] uppercase font-black tracking-widest border-b border-gray-100">
            <tr>
              <th className="px-6 py-4">Employee</th>
              <th className="px-6 py-4">Basic</th>
              <th className="px-6 py-4">Overtime</th>
              <th className="px-6 py-4">Tax (10%)</th>
              <th className="px-6 py-4">Net Salary</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {records.map((r) => (
              <tr key={r.payroll.id} className="hover:bg-gray-50 transition-colors group">
                <td className="px-6 py-4">
                  <p className="font-bold text-gray-800">{r.employee_name}</p>
                  <p className="text-[10px] text-gray-400">ID: {r.payroll.employee_id}</p>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 font-medium">${r.payroll.basic_salary.toLocaleString()}</td>
                <td className="px-6 py-4 text-sm text-indigo-600 font-bold">+${r.payroll.overtime_pay.toLocaleString()}</td>
                <td className="px-6 py-4 text-sm text-red-400">-${r.payroll.tax_amount.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <p className="text-sm font-black text-gray-800">${r.payroll.net_salary.toLocaleString()}</p>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="p-2 text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                    <Download className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-400 italic">No payroll records found for this period. Click "Process" to generate.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Payroll;
