import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { recruitmentService, Application } from '../services/recruitmentService';
import { User, Mail, Phone, FileText, ChevronRight, Loader2, CheckCircle2, XCircle, Clock, Search } from 'lucide-react';

const Applications: React.FC = () => {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');
  
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchApplications();
  }, [jobId]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const data = await recruitmentService.getApplications(jobId ? Number(jobId) : undefined);
      setApplications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: number, status: string) => {
    try {
      setStatusLoading(id);
      await recruitmentService.updateApplicationStatus(id, status);
      fetchApplications();
    } catch (err) {
      alert('Failed to update status');
    } finally {
      setStatusLoading(null);
    }
  };

  const statusColors: any = {
    APPLIED: 'bg-blue-100 text-blue-700',
    SCREENING: 'bg-indigo-100 text-indigo-700',
    INTERVIEW: 'bg-amber-100 text-amber-700',
    OFFER: 'bg-purple-100 text-purple-700',
    HIRED: 'bg-green-100 text-green-700',
    REJECTED: 'bg-red-100 text-red-700'
  };

  if (loading && applications.length === 0) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-indigo-600" /></div>;

  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState<number | null>(null);
  const [interviewData, setInterviewData] = useState({ scheduled_at: '', type: 'TECHNICAL' });

  const handleScheduleInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    try {
      // In a real app, you'd call a dedicated endpoint
      alert(`Interview scheduled for application ${selectedApp} at ${interviewData.scheduled_at}`);
      setIsInterviewModalOpen(false);
    } catch (err) {
      alert('Failed to schedule interview');
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Candidate Pipeline</h1>
        <p className="text-gray-500">Track and manage applicants through the hiring workflow</p>
      </div>

      <div className="space-y-4">
        {applications.map((app) => (
          <div key={app.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">{app.candidate.name}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                    <span className="font-medium text-indigo-600">Applied for: {app.job_title || 'Position'}</span>
                    <div className="flex items-center"><Mail className="w-3 h-3 mr-1" /> {app.candidate.email}</div>
                    <div className="flex items-center"><Phone className="w-3 h-3 mr-1" /> {app.candidate.phone || 'N/A'}</div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className={`px-3 py-1 rounded-full text-xs font-bold ${statusColors[app.status]}`}>
                  {app.status}
                </div>
                
                <div className="h-8 w-px bg-gray-100 hidden lg:block"></div>

                <div className="flex items-center space-x-2">
                  <select 
                    className="text-xs font-bold border border-gray-200 rounded-lg p-2 focus:ring-0 focus:border-indigo-500"
                    value={app.status}
                    onChange={(e) => handleStatusUpdate(app.id, e.target.value)}
                    disabled={statusLoading === app.id}
                  >
                    <option value="APPLIED">Applied</option>
                    <option value="SCREENING">Screening</option>
                    <option value="INTERVIEW">Interview</option>
                    <option value="OFFER">Offer</option>
                    <option value="HIRED">Hired</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                  
                  <button 
                    onClick={() => { setSelectedApp(app.id); setIsInterviewModalOpen(true); }}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Schedule Interview"
                  >
                    <Clock className="w-5 h-5" />
                  </button>
                  
                  <a 
                    href={app.candidate.resume_url || '#'} 
                    target="_blank" 
                    rel="noreferrer"
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="View Resume"
                  >
                    <FileText className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </div>
            
            {app.notes && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg text-sm text-gray-600 italic">
                "{app.notes}"
              </div>
            )}
            
            <div className="mt-4 pt-4 border-t border-gray-50 flex items-center text-[10px] text-gray-400 font-bold uppercase tracking-widest">
              <Clock className="w-3 h-3 mr-1" /> Applied {new Date(app.applied_at).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {/* Interview Modal */}
      {isInterviewModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-8 relative">
            <h2 className="text-xl font-bold mb-6">Schedule Interview</h2>
            <form onSubmit={handleScheduleInterview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                <input 
                  type="datetime-local" required className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  value={interviewData.scheduled_at}
                  onChange={(e) => setInterviewData({...interviewData, scheduled_at: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  value={interviewData.type}
                  onChange={(e) => setInterviewData({...interviewData, type: e.target.value})}
                >
                  <option value="TECHNICAL">Technical</option>
                  <option value="HR">HR</option>
                  <option value="BEHAVIORAL">Behavioral</option>
                </select>
              </div>
              <div className="flex space-x-3 pt-4">
                <button type="button" onClick={() => setIsInterviewModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700">
                  Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applications;
