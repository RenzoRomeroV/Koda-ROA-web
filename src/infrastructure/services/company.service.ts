import axios from 'axios';

const API_URL = 'http://localhost:3000/api/company';

export interface CompanyCertificate {
  id?: number;
  name: string;
  emission_date: string;
  expiration_date: string;
}

export interface ExperienceRecord {
  id: number | null;
  keyword: string;
  amount: number;
  currency: string;
  is_from_bot: boolean;
}

export interface PersonnelCertification {
  name: string;
  type: 'certificado' | 'curso';
  start_date?: string;
  end_date?: string;
  hours?: number;
}

export interface PersonnelRecord {
  id?: number;
  dni: string;
  name: string;
  position: string;
  years_experience?: number;
  personnel_certifications?: PersonnelCertification[];
}


export interface FullProfile {
  certifications: CompanyCertificate[];
  experience: ExperienceRecord[];
  personnel: PersonnelRecord[];
}

export const companyService = {
  getProfile: async (): Promise<FullProfile> => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.get(`${API_URL}/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  upsertCertification: async (cert: CompanyCertificate) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.post(`${API_URL}/certification`, cert, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  deleteCertification: async (id: number) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.delete(`${API_URL}/certification/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  updateExperience: async (exp: { keyword: string, amount: number, currency: string, oldKeyword?: string }) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.post(`${API_URL}/experience`, exp, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  savePersonnel: async (person: { id?: number, dni: string, name: string, position: string, years_experience?: number, certs: PersonnelCertification[] }) => {

    const token = localStorage.getItem('koda_token');
    const response = await axios.post(`${API_URL}/personnel`, person, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  deletePersonnel: async (id: number) => {
    const token = localStorage.getItem('koda_token');
    const response = await axios.delete(`${API_URL}/personnel/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }
};
