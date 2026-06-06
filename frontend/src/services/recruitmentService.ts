import api from '../api/axios';

export interface JobPosting {
  id: number;
  title: string;
  description: string;
  requirements: string | null;
  department_id: number | null;
  location: string | null;
  salary_range: string | null;
  status: 'DRAFT' | 'OPEN' | 'CLOSED';
  created_at: string;
}

export interface Candidate {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  resume_url: string | null;
}

export interface Application {
  id: number;
  job_id: number;
  candidate_id: number;
  status: 'APPLIED' | 'SCREENING' | 'INTERVIEW' | 'OFFER' | 'HIRED' | 'REJECTED';
  notes: string | null;
  applied_at: string;
  candidate: Candidate;
  job_title?: string;
}

export const recruitmentService = {
  getJobs: async (status?: string) => {
    const params = { status };
    const response = await api.get<JobPosting[]>('/recruitment/jobs', { params });
    return response.data;
  },
  createJob: async (data: Partial<JobPosting>) => {
    const response = await api.post<JobPosting>('/recruitment/jobs', data);
    return response.data;
  },
  updateJob: async (id: number, data: Partial<JobPosting>) => {
    const response = await api.patch<JobPosting>(`/recruitment/jobs/${id}`, data);
    return response.data;
  },
  getApplications: async (jobId?: number) => {
    const params = { job_id: jobId };
    const response = await api.get<Application[]>('/recruitment/applications', { params });
    return response.data;
  },
  updateApplicationStatus: async (id: number, status: string) => {
    const response = await api.patch<Application>(`/recruitment/applications/${id}/status`, null, { params: { status } });
    return response.data;
  },
  apply: async (jobId: number, data: any, tenantId: number) => {
    const response = await api.post(`/recruitment/jobs/${jobId}/apply`, data, { params: { tenant_id: tenantId } });
    return response.data;
  }
};
