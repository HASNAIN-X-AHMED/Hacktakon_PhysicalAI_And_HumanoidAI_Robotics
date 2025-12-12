import axios from 'axios';

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// API service functions
export const apiService = {
  // Chapter-related API calls
  getChapters: () => api.get('/chapters'),
  getChapter: (chapterId: string) => api.get(`/chapters/${chapterId}`),
  getChapterInUrdu: (chapterId: string) => api.get(`/chapters/${chapterId}/translate`),

  // RAG-related API calls
  queryRAG: (data: { query: string; user_id?: string }) =>
    api.post('/rag/query', data),

  // User-related API calls
  getUserProfile: () => api.get('/user/profile'),
  updateUserProfile: (data: any) => api.post('/user/profile', data),

  // Personalization-related API calls
  personalizeChapter: (chapterId: string, userId: string) =>
    api.post(`/personalize/chapter/${chapterId}`, { user_id: userId }),

  trackPersonalizationUsage: (userId: string, chapterId: string) =>
    api.post(`/user-progress/${userId}/${chapterId}/personalization`),

  updateUserProgress: (userId: string, chapterId: string, progressData: any) =>
    api.put(`/user-progress/${userId}/${chapterId}`, progressData),

  // Translation-related API calls
  getUrduTranslation: (chapterId: string) =>
    api.get(`/translation/urdu/${chapterId}`),
};

export default api;