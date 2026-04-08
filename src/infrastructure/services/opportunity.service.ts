import axios from 'axios';

const API_URL = 'http://localhost:3000/api/opportunities';

export const opportunityService = {
  getOpportunities: async (filters?: { sourcePage?: string, status?: string, date?: string, search?: string }, signal?: AbortSignal) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.get(API_URL, {
      headers: { Authorization: `Bearer ${token}` },
      params: filters,
      signal
    });
    return response.data;
  },

  updateStatus: async (id: number, status: string) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.patch(`${API_URL}/status`, 
      { id, status },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  getSummary: async (id: string | number) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.get(`${API_URL}/${id}/summary`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  uploadPdf: async (id: number, file: File) => {
    const token = localStorage.getItem('koda_token');
    const formData = new FormData();
    formData.append('id', String(id));
    formData.append('file', file);

    const response = await axios.post(`${API_URL}/upload-pdf`, formData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  saveSummary: async (id: number, summary: string, requirements: any = null) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.post(`${API_URL}/save-summary`, 
      { id, summary, requirements },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  }
};
