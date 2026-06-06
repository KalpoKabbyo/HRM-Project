import React, { useState, useEffect } from 'react';
import { attendanceService, Attendance } from '../services/attendanceService';
import { Clock, LogIn, LogOut, Calendar, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AttendancePage: React.FC = () => {
  const [todayRecord, setTodayRecord] = useState<Attendance | null>(null);
  const [myHistory, setMyHistory] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const { user } = useAuth();

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const [today, history] = await Promise.all([
        attendanceService.getTodayStatus(),
        attendanceService.getMyAttendance()
      ]);
      setTodayRecord(today);
      setMyHistory(history);
    } catch (err) {
      setError('Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    try {
      setActionLoading(true);
      const record = await attendanceService.clockIn();
      setTodayRecord(record);
      fetchAttendance();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Clock-in failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleClockOut = async () => {
    try {
      setActionLoading(true);
      const record = await attendanceService.clockOut();
      setTodayRecord(record);
      fetchAttendance();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Clock-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  const formatTime = (isoString: string | null) => {
    if (!isoString) return '--:--';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading && myHistory.length === 0) {
    return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-indigo-600" /></div>;
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Attendance</h1>
        <p className="text-gray-500">Track your working hours and daily presence</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Clock In/Out Widget */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 flex flex-col items-center text-center">
            <div className="p-4 bg-indigo-50 rounded-full mb-6">
              <Clock className="w-12 h-12 text-indigo-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </h2>
            <p className="text-gray-500 mb-8">{new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</p>

            <div className="w-full space-y-4">
              {!todayRecord?.check_in ? (
                <button
                  onClick={handleClockIn}
                  disabled={actionLoading}
                  className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 flex items-center justify-center transition-all disabled:opacity-50"
                >
                  {actionLoading ? <Loader2 className="animate-spin mr-2" /> : <LogIn className="mr-2" />}
                  Clock In
                </button>
              ) : !todayRecord?.check_out ? (
                <button
                  onClick={handleClockOut}
                  disabled={actionLoading}
                  className="w-full bg-amber-500 text-white py-4 rounded-xl font-bold hover:bg-amber-600 flex items-center justify-center transition-all disabled:opacity-50"
                >
                  {actionLoading ? <Loader2 className="animate-spin mr-2" /> : <LogOut className="mr-2" />}
                  Clock Out
                </button>
              ) : (
                <div className="bg-green-50 text-green-700 p-4 rounded-xl flex items-center justify-center font-bold">
                  <CheckCircle2 className="mr-2" /> Shift Completed
                </div>
              )}
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 w-full">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-xs text-gray-400 uppercase font-bold mb-1">Check In</p>
                <p className="text-lg font-bold text-gray-700">{formatTime(todayRecord?.check_in || null)}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-xs text-gray-400 uppercase font-bold mb-1">Check Out</p>
                <p className="text-lg font-bold text-gray-700">{formatTime(todayRecord?.check_out || null)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Attendance History */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center">
              <h2 className="font-bold text-gray-800 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-indigo-600" /> Recent History
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-xs uppercase font-bold">
                  <tr>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">In / Out</th>
                    <th className="px-6 py-4">Hours</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {myHistory.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-800">
                        {new Date(record.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatTime(record.check_in)} - {formatTime(record.check_out)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-gray-700">{record.work_hours}h</div>
                        {record.overtime_hours > 0 && (
                          <div className="text-[10px] text-indigo-600">+{record.overtime_hours}h OT</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                          record.status === 'PRESENT' ? 'bg-green-100 text-green-700' :
                          record.status === 'LATE' ? 'bg-amber-100 text-amber-700' :
                          record.status === 'ABSENT' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {myHistory.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-gray-500">No attendance history found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendancePage;
