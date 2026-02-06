import axios from 'axios';
import type { Patient, PatientDTO } from '@/types/patient';

const API_URL = 'http://localhost:8080/api/patients';

// Axios instance oluşturarak base URL ve token yönetimini kolaylaştırabiliriz
const axiosInstance = axios.create({
  baseURL: API_URL,
});

// Request interceptor ile her isteğe token ekle
axiosInstance.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const getPatients = async (): Promise<Patient[]> => {
  const response = await axiosInstance.get<Patient[]>('');
  return response.data;
};

export const addPatient = async (patientData: PatientDTO): Promise<Patient> => {
  const response = await axiosInstance.post<Patient>('', patientData);
  return response.data;
};

export const deletePatient = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/${id}`);
};

export const updatePatientStatus = async (id: number, status: string): Promise<Patient> => {
  // Backend Gereksinimi:
  // Method: PATCH
  // URL: /api/patients/{id}/status (BaseURL zaten /api/patients)
  // Query Param: ?status=IN_PROGRESS (params objesi bunu sağlar)
  // Body: null
  const response = await axiosInstance.patch<Patient>(`/${id}/status`, null, {
    params: { status: status }
  });
  return response.data;
};

export const getPatientById = async (id: number): Promise<Patient> => {
  const response = await axiosInstance.get<Patient>(`/${id}`);
  return response.data;
};
