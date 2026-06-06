import React, { useState, useEffect } from 'react';
import { recruitmentService, JobPosting } from '../services/recruitmentService';
import { Briefcase, Plus, Search, ExternalLink, MoreVertical, Loader2, MapPin, DollarSign, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Jobs: React.FC = () => {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const { user } = useAuth();
  const canManage = user?.role === 'SUPER_ADMIN' || user?.role === 'HR_MANAGER';

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await recruitmentService.getJobs();
      setJobs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = jobs.filter(j => 
    j.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Job Postings</h1>
          <p className="text-gray-500">Manage your hiring pipeline and open positions</p>
        </div>
        {canManage && (
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center shadow-sm">
            <Plus className="w-4 h-4 mr-2" /> New Job Posting
          </button>
        )}
      </div>

      <div className="mb-6 relative">
        <Search className="absolute top-3 left-4 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search jobs..."
          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-indigo-600" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredJobs.map((job) => (
            <div key={job.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                    job.status === 'OPEN' ? 'bg-green-100 text-green-700' :
                    job.status === 'DRAFT' ? 'bg-amber-100 text-amber-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {job.status}
                  </div>
                  <button className="text-gray-400 hover:text-gray-600"><MoreVertical className="w-4 h-4" /></button>
                </div>
                
                <h3 className="text-lg font-bold text-gray-800 mb-1">{job.title}</h3>
                <p className="text-gray-500 text-sm mb-6 line-clamp-2">{job.description}</p>
                
                <div className="space-y-2 mb-6">
                  <div className="flex items-center text-xs text-gray-400"><MapPin className="w-3 h-3 mr-2" /> {job.location || 'Remote'}</div>
                  <div className="flex items-center text-xs text-gray-400"><DollarSign className="w-3 h-3 mr-2" /> {job.salary_range || 'Not specified'}</div>
                  <div className="flex items-center text-xs text-gray-400"><Clock className="w-3 h-3 mr-2" /> Posted {new Date(job.created_at).toLocaleDateString()}</div>
                </div>

                <div className="pt-6 border-t border-gray-50 flex justify-between items-center">
                  <Link 
                    to={`/recruitment/applications?jobId=${job.id}`}
                    className="text-indigo-600 text-sm font-bold hover:underline"
                  >
                    View Applications
                  </Link>
                  <button className="p-2 bg-gray-50 rounded-lg text-gray-400 hover:text-indigo-600 transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredJobs.length === 0 && (
            <div className="col-span-full p-12 text-center text-gray-500 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
              No jobs found matching your search.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Jobs;
