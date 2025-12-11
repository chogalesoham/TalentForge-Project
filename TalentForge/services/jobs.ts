import api from './api';

// Types
interface JobFilters {
  search?: string;
  location?: string;
  type?: string;
  experience?: string;
  skills?: string;
  page?: number;
  limit?: number;
}

// Job API endpoints
export const jobAPI = {
  // Get all jobs
  getAllJobs: async (filters: JobFilters = {}) => {
    try {
      const params = new URLSearchParams();
      
      if (filters.search) params.append('search', filters.search);
      if (filters.location) params.append('location', filters.location);
      if (filters.type) params.append('type', filters.type);
      if (filters.experience) params.append('experience', filters.experience);
      if (filters.skills) params.append('skills', filters.skills);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const queryString = params.toString();
      const url = queryString ? `/jobs?${queryString}` : '/jobs';
      
      const response = await api.get(url);
      return response.data;
    } catch (error: any) {
      const axiosError = error as any;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },

  // Get recommended jobs for user
  getRecommendedJobs: async (userId: string, limit = 10) => {
    try {
      const response = await api.get(`/jobs/recommended/${userId}?limit=${limit}`);
      return response.data;
    } catch (error: any) {
      const axiosError = error as any;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },

  // Get job by ID
  getJobById: async (jobId: string) => {
    try {
      const response = await api.get(`/jobs/${jobId}`);
      // Backend returns { success: true, job: {...} }
      return response.data.job;
    } catch (error: any) {
      const axiosError = error as any;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },

  // Create new job (recruiters only)
  createJob: async (jobData: any) => {
    try {
      console.log('Creating job with data:', jobData);
      
      // For now, always use JSON (logo upload via FormData is complex in RN)
      // We'll save the logo URI as a string reference for future implementation
      const payload = {
        title: jobData.title,
        company: jobData.company,
        description: jobData.description,
        location: jobData.location,
        type: jobData.type,
        experience: jobData.experience || '',
        salary: jobData.salary,
        requiredSkills: jobData.requiredSkills,
        companyDescription: jobData.companyDescription || '',
        logo: jobData.logo?.uri || '', // Save URI as string for now
      };
      
      console.log('Sending JSON request to create job...');
      const response = await api.post('/jobs', payload, {
        timeout: 30000,
      });
      
      console.log('Job created successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Create job error details:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Error message:', error.message);
      
      const axiosError = error as any;
      if (axiosError.response) {
        // Server responded with error
        throw axiosError.response.data;
      } else if (axiosError.request) {
        // Request made but no response
        throw { success: false, message: 'No response from server. Check if backend is running on http://192.168.1.105:5000' };
      } else {
        // Error in request setup
        throw { success: false, message: error.message || 'Failed to create request' };
      }
    }
  },

  // Get jobs posted by recruiter
  getRecruiterJobs: async (recruiterId: string) => {
    try {
      const response = await api.get(`/jobs/recruiter/${recruiterId}`);
      return response.data;
    } catch (error: any) {
      const axiosError = error as any;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },
};

export default jobAPI;
