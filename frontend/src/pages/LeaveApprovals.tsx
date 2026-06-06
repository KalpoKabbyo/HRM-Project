import React, { useState, useEffect } from 'react';
import { leaveService, LeaveRequest } from '../services/leaveService';
import { CheckCircle2, XCircle, Loader2, Calendar, User, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LeaveApprovals: React.FC = () => {
  const [requests, setRequests] = useState<{ leave: LeaveRequest, employee_name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await leaveService.getPendingLeaves();
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      setActionLoading(id);
      await leaveService.updateStatus(id, status);
      fetchRequests();
    } catch (err) {
      alert('Failed to update status');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading && requests.length === 0) return <div className="flex justify-center p-12"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Leave Approvals</h1>
        <p className="text-gray-500">Review and manage pending time-off requests from your team</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {requests.map((r) => (
          <div key={r.leave.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md transition-shadow">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                {r.employee_name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-gray-800 text-lg">{r.employee_name}</h3>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase">{r.leave.leave_type}</span>
                  <div className="flex items-center text-xs text-gray-500"><Calendar className="w-3 h-3 mr-1" /> {new Date(r.leave.start_date).toLocaleDateString()} - {new Date(r.leave.end_date).toLocaleDateString()}</div>
                </div>
                <p className="text-sm text-gray-600 mt-3 bg-gray-50 p-3 rounded-lg border-l-4 border-gray-200">{r.leave.reason || 'No reason provided.'}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 shrink-0">
              <button
                disabled={!!actionLoading}
                onClick={() => handleStatusUpdate(r.leave.id, 'REJECTED')}
                className="flex-1 md:flex-none px-6 py-2 rounded-lg border border-red-200 text-red-600 font-bold hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                {actionLoading === r.leave.id ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Reject'}
              </button>
              <button
                disabled={!!actionLoading}
                onClick={() => handleStatusUpdate(r.leave.id, 'APPROVED')}
                className="flex-1 md:flex-none px-6 py-2 rounded-lg bg-green-600 text-white font-bold hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50"
              >
                {actionLoading === r.leave.id ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Approve'}
              </button>
            </div>
          </div>
        ))}
        {requests.length === 0 && (
          <div className="bg-gray-50 rounded-xl p-12 text-center border-2 border-dashed border-gray-200">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <CheckCircle2 className="text-green-500 w-8 h-8" />
            </div>
            <h3 className="font-bold text-gray-800 text-lg">All caught up!</h3>
            <p className="text-gray-500 mt-1">There are no pending leave requests to review.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveApprovals;
