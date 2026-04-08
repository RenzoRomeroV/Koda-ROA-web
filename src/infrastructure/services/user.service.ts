import axios from 'axios';

const API_URL = 'http://localhost:3000/api/users';

export const userService = {
  getProfile: async () => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.get(`${API_URL}/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  updateProfile: async (userData: any) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.patch(`${API_URL}/me`, userData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  changePassword: async (passwords: any) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.post(`${API_URL}/change-password`, passwords, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }
};
