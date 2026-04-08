import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

export const authService = {
  login: async (phoneNumber: string, password: string) => {
    const rawData = JSON.stringify({ phoneNumber, password });
    const encodedData = btoa(encodeURIComponent(rawData)); 
    const response = await axios.post(`${API_URL}/auth/login`, { login_data: encodedData });
    return response.data;
  },

  register: async (userData: any) => {
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    return response.data;
  },

  recoverPassword: async (email: string) => {
    const response = await axios.post(`${API_URL}/auth/forgot-password`, { email });
    return response.data;
  },

  completeProfile: async (phoneNumber: string, email: string, password: string) => {
    const response = await axios.post(`${API_URL}/auth/complete-profile`, { phoneNumber, email, password });
    return response.data;
  },

  getConfig: async () => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.get(`${API_URL}/config`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  updateConfig: async (config: any) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.post(`${API_URL}/config`, config, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  getPaymentHistory: async (signal?: AbortSignal) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.get(`${API_URL}/payments/history`, {
      headers: { Authorization: `Bearer ${token}` },
      signal
    });
    return response.data;
  }
};


