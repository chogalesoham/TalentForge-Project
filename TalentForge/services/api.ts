import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Define types
interface SignupData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'applicant' | 'recruiter';
  skills?: string;
  companyName?: string;
}

interface LoginCredentials {
  email: string;
  password: string;
  role: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: any;
}

// Create axios instance
const api = axios.create({
  baseURL: 'http://10.142.174.158:5000/api', // Updated IP address
  timeout: 30000, // Increased timeout for file uploads
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token to headers
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error reading token from storage:', error);
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear storage
      try {
        await AsyncStorage.removeItem('authToken');
        await AsyncStorage.removeItem('userData');
      } catch (e) {
        console.error('Error clearing storage:', e);
      }
    }
    return Promise.reject(error);
  }
);

// Auth API endpoints
export const authAPI = {
  // Signup
  signup: async (userData: SignupData): Promise<ApiResponse> => {
    try {
      const response = await api.post('/auth/signup', userData);
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },

  // Login
  login: async (credentials: LoginCredentials): Promise<ApiResponse> => {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },

  // Get current user
  getMe: async (): Promise<ApiResponse> => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      throw axiosError.response?.data || { success: false, message: 'Network error' };
    }
  },
};

export default api;
