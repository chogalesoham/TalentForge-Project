import api from './api';

export const shortlistAPI = {
  // Run AI shortlisting for a job
  runAIShortlisting: async (jobId: string) => {
    try {
      console.log('Calling API: POST /shortlist/run/' + jobId);
      const response = await api.post(`/shortlist/run/${jobId}`, {}, {
        timeout: 300000, // 5 minutes for AI processing
      });
      console.log('API response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API error:', error.response?.data || error.message);
      if (error.response?.data) {
        throw error.response.data;
      }
      throw { 
        success: false, 
        message: error.message || 'Network error. Please check if backend server is running on port 5000.',
        error: error.toString()
      };
    }
  },

  // Get shortlisted candidates for a job
  getShortlistedCandidates: async (jobId: string) => {
    try {
      const response = await api.get(`/shortlist/job/${jobId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { success: false, message: 'Network error' };
    }
  },

  // Update shortlist status
  updateShortlistStatus: async (shortlistId: string, status: string) => {
    try {
      const response = await api.patch(`/shortlist/${shortlistId}/status`, { status });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { success: false, message: 'Network error' };
    }
  },
};
