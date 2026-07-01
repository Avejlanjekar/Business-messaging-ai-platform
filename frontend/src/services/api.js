import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Return response.data directly
api.interceptors.response.use(
  (response) => {
    // ✅ FIX: Return the data directly instead of the whole response
    return response.data;
  },
  (error) => {
    if (error.response) {
      // Don't show toast for 429 errors to avoid spam
      if (error.response.status !== 429) {
        switch (error.response.status) {
          case 401:
            toast.error('Please login again');
            localStorage.removeItem('token');
            window.location.href = '/login';
            break;
          case 403:
            toast.error('You do not have permission to perform this action');
            break;
          case 404:
            toast.error('Resource not found');
            break;
          case 500:
            toast.error('Server error. Please try again later');
            break;
          default:
            toast.error(error.response.data?.error || 'An error occurred');
        }
      }
    } else if (error.request) {
      toast.error('Network error. Please check your connection');
    } else {
      toast.error('An unexpected error occurred');
    }
    return Promise.reject(error);
  }
);

// Contacts API
export const getContacts = (params) => api.get('/contacts', { params });
export const getContact = (id) => api.get(`/contacts/${id}`);
export const createContact = (data) => api.post('/contacts', data);
export const updateContact = (id, data) => api.put(`/contacts/${id}`, data);
export const deleteContact = (id) => api.delete(`/contacts/${id}`);
export const bulkImportContacts = (data) => api.post('/contacts/bulk-import', data);

// Conversations API
export const getConversations = (params) => api.get('/conversations', { params });
export const getConversation = (id) => api.get(`/conversations/${id}`);
export const getMessages = (conversationId) => api.get(`/conversations/${conversationId}/messages`);
export const createConversation = (data) => api.post('/conversations', data);
export const updateConversation = (id, data) => api.put(`/conversations/${id}`, data);
export const archiveConversation = (id) => api.put(`/conversations/${id}/archive`);
export const toggleAIAutoReply = (id, enabled) => api.put(`/conversations/${id}/ai-toggle`, { enabled });

// Messages API
export const sendMessage = (data) => api.post('/messages', data);
export const getMessage = (id) => api.get(`/messages/${id}`);
export const markMessageAsRead = (id) => api.put(`/messages/${id}/read`);
export const deleteMessage = (id) => api.delete(`/messages/${id}`);

// AI API
export const getAISettings = () => api.get('/ai/settings');
export const updateAISettings = (data) => api.put('/ai/settings', data);
export const generateAIResponse = (data) => api.post('/ai/generate', data);
export const testAIConnection = () => api.get('/ai/test');

// Dashboard API
export const getDashboardStats = () => api.get('/dashboard/stats');
export const getActivity = () => api.get('/dashboard/activity');

// WhatsApp API
export const sendWhatsAppMessage = (data) => api.post('/whatsapp/send', data);
export const getWhatsAppStatus = () => api.get('/whatsapp/status');
export const getPhoneNumbers = () => api.get('/whatsapp/phone-numbers');

export default api;