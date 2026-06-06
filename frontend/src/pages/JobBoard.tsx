import React, { useState, useEffect } from 'react';
import { recruitmentService, JobPosting } from '../services/recruitmentService';
import { MapPin, DollarSign, Briefcase, FileText, Send, Loader2, CheckCircle2 } from 'lucide-react';

const JobBoard: React.FC = () => {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingJob, setApplyingJob] = useState<JobPosting | null>(null);
  const [submitted, setSubmitted] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    resume_url: '',
    notes: ''
  });

  // Simulated Tenant ID for public board (usually derived from subdomain)
  const TENANT_ID = 1;

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await recruitmentService.getJobs('OPEN');
      setJobs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;
    try {
      setLoading(true);
      await recruitmentService.apply(applyingJob.id, formData, TENANT_ID);
      setSubmitted(true);
    } catch (err) {
      alert('Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-12 rounded-2xl shadow-xl max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="text-green-600 w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Application Submitted!</h2>
          <p className="text-gray-600 mb-8">Thank you for your interest. Our team will review your application and get back to you soon.</p>
          <button 
            onClick={() => { setSubmitted(false); setApplyingJob(null); }}
            className="text-indigo-600 font-bold hover:underline"
          >
            Back to Job Board
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black text-gray-900 mb-4">Join Our Team</h1>
          <p className="text-lg text-gray-600">Discover your next career move at our company.</p>
        </div>

        {loading && jobs.length === 0 ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-indigo-600" /></div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-lg transition-all">
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">{job.title}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                    <div className="flex items-center"><MapPin className="w-4 h-4 mr-1" /> {job.location || 'Remote'}</div>
                    <div className="flex items-center"><Briefcase className="w-4 h-4 mr-1" /> Full-time</div>
                    <div className="flex items-center"><DollarSign className="w-4 h-4 mr-1" /> {job.salary_range || 'Competitive'}</div>
                  </div>
                  <p className="text-gray-600 line-clamp-2">{job.description}</p>
                </div>
                <button 
                  onClick={() => setApplyingJob(job)}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md shrink-0"
                >
                  Apply Now
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Apply Modal */}
        {applyingJob && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-8 relative my-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-1">Apply for {applyingJob.title}</h2>
              <p className="text-gray-500 mb-8">Please fill in your details below to submit your application.</p>
              
              <form onSubmit={handleApply} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                    <input type="text" required className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                    <input type="email" required className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
                    <input type="text" className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Resume Link (PDF)</label>
                    <input type="text" className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500" placeholder="https://..." value={formData.resume_url} onChange={(e) => setFormData({...formData, resume_url: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Cover Note / Why you?</label>
                  <textarea rows={4} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500" value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
                </div>
                
                <div className="flex space-x-4 pt-6">
                  <button type="button" onClick={() => setApplyingJob(null)} className="flex-1 px-4 py-3 text-gray-500 font-bold hover:bg-gray-100 rounded-xl transition-all">Cancel</button>
                  <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 text-white px-4 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg flex items-center justify-center">
                    {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <><Send className="w-5 h-5 mr-2" /> Submit Application</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobBoard;
