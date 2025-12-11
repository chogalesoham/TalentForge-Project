import api from './api';

// Application API endpoints
export const applicationAPI = {
  // Submit job application
  submitApplication: async (applicationData: any, resumeFile: any) => {
    try {
      console.log('Submitting application...');
      console.log('Application data:', applicationData);
      console.log('Resume file:', resumeFile);

      // Create FormData for file upload
      const formData: any = new FormData();

      // Append resume file
      formData.append('resume', {
        uri: resumeFile.uri,
        type: resumeFile.mimeType || 'application/pdf',
        name: resumeFile.name || `resume-${Date.now()}.pdf`,
      } as any);

      // Append application fields
      formData.append('jobId', applicationData.jobId);
      formData.append('name', applicationData.name);
      formData.append('email', applicationData.email);
      formData.append('phone', applicationData.phone);
      formData.append('experienceYears', applicationData.experienceYears.toString());
      formData.append('education', applicationData.education);
      
      // Handle skills array
      if (Array.isArray(applicationData.skills)) {
        formData.append('skills', applicationData.skills.join(','));
      } else if (applicationData.skills) {
        formData.append('skills', applicationData.skills);
      }

      // Optional fields
      if (applicationData.coverLetter) {
        formData.append('coverLetter', applicationData.coverLetter);
      }
      if (applicationData.githubProfile) {
        formData.append('githubProfile', applicationData.githubProfile);
      }

      console.log('Sending application request...');
      
      const response = await api.post('/applications', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });

      console.log('Application submitted successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Submit application error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      const axiosError = error as any;
      if (axiosError.response) {
        throw axiosError.response.data;
      } else if (axiosError.request) {
        throw { success: false, message: 'No response from server. Please check your connection.' };
      } else {
        throw { success: false, message: error.message || 'Failed to submit application' };
      }
    }
  },

  // Get application by ID
  getApplicationById: async (applicationId: string) => {
    try {
      console.log('getApplicationById called with:', applicationId);
      const response = await api.get(`/applications/${applicationId}`);
      console.log('API response:', response.data);
      return response.data.application;
    } catch (error: any) {
      console.error('getApplicationById error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      const axiosError = error as any;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },

  // Get all applications for a user
  getUserApplications: async (userId: string) => {
    try {
      const response = await api.get(`/applications/user/${userId}`);
      return response.data;
    } catch (error: any) {
      const axiosError = error as any;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },

  // Get all applications for a job (recruiter)
  getJobApplications: async (jobId: string) => {
    try {
      const response = await api.get(`/jobs/${jobId}/applications`);
      return response.data;
    } catch (error: any) {
      const axiosError = error as any;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },

  // Update application status (recruiter)
  updateApplicationStatus: async (applicationId: string, status: string) => {
    try {
      const response = await api.patch(`/applications/${applicationId}/status`, { status });
      return response.data;
    } catch (error: any) {
      const axiosError = error as any;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },

  // Check if user already applied for a job
  checkIfApplied: async (userId: string, jobId: string) => {
    try {
      const response = await api.get(`/applications/user/${userId}`);
      const applications = response.data.applications || [];
      return applications.some((app: any) => app.job.id === jobId);
    } catch (error) {
      return false;
    }
  },

  // Get recent applications across all recruiter's jobs
  getRecentApplications: async (limit: number = 10) => {
    try {
      const response = await api.get(`/applications/recent?limit=${limit}`);
      return response.data;
    } catch (error: any) {
      const axiosError = error as any;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },
};
