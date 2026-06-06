import React, { useState, useEffect } from 'react';
import { leaveService, LeaveRequest, LeaveBalance } from '../services/leaveService';
import { Calendar, Plus, Clock, CheckCircle2, XCircle, Loader2, Info } from 'lucide-react';

const Leaves: React.FC = () => {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [balance, setBalance] = useState<LeaveBalance | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    leave_type: 'ANNUAL',
    start_date: '',
    end_date: '',
    reason: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [leaveData, balanceData] = await Promise.all([
        leaveService.getMyLeaves(),
        leaveService.getMyBalance()
      ]);
      setLeaves(leaveData);
      setBalance(balanceData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await leaveService.applyLeave(formData as any);
      setIsModalOpen(false);
      setFormData({ leave_type: 'ANNUAL', start_date: '', end_date: '', reason: '' });
      fetchData();
    } catch (err) {
      alert('Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && leaves.length === 0) return <div className="flex justify-center p-12"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">My Leaves</h1>
          <p className="text-gray-500">Apply for time off and track your leave balance</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" /> Apply for Leave
        </button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-l-indigo-600">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-bold text-gray-700 uppercase text-xs tracking-wider">Annual Leave</h3>
            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded">Standard</span>
          </div>
          <div className="flex items-baseline space-x-2">
            <p className="text-3xl font-bold text-gray-800">{balance ? balance.annual - balance.used_annual : 0}</p>
            <p className="text-sm text-gray-400">days remaining</p>
          </div>
          <p className="text-xs text-gray-500 mt-2">{balance?.used_annual} days used of {balance?.annual} total</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-l-emerald-500">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-bold text-gray-700 uppercase text-xs tracking-wider">Sick Leave</h3>
            <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded">Medical</span>
          </div>
          <div className="flex items-baseline space-x-2">
            <p className="text-3xl font-bold text-gray-800">{balance ? balance.sick - balance.used_sick : 0}</p>
            <p className="text-sm text-gray-400">days remaining</p>
          </div>
          <p className="text-xs text-gray-500 mt-2">{balance?.used_sick} days used of {balance?.sick} total</p>
        </div>
      </div>

      {/* Leave History */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h2 className="font-bold text-gray-800 flex items-center"><Calendar className="w-5 h-5 mr-2 text-indigo-600" /> Leave History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase font-bold">
              <tr>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Period</th>
                <th className="px-6 py-4">Reason</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leaves.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">{l.leave_type}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(l.start_date).toLocaleDateString()} - {new Date(l.end_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 italic max-w-xs truncate">{l.reason}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold inline-flex items-center ${
                      l.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                      l.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {l.status === 'APPROVED' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                      {l.status === 'PENDING' && <Clock className="w-3 h-3 mr-1" />}
                      {l.status === 'REJECTED' && <XCircle className="w-3 h-3 mr-1" />}
                      {l.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Application Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-8 relative">
            <h2 className="text-xl font-bold mb-6">Request Time Off</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                <select 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500"
                  value={formData.leave_type}
                  onChange={(e) => setFormData({...formData, leave_type: e.target.value})}
                >
                  <option value="ANNUAL">Annual Leave</option>
                  <option value="SICK">Sick Leave</option>
                  <option value="MATERNITY">Maternity</option>
                  <option value="UNPAID">Unpaid</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input 
                    type="date" required className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    value={formData.start_date}
                    onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input 
                    type="date" required className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    value={formData.end_date}
                    onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <textarea 
                  rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaves;
