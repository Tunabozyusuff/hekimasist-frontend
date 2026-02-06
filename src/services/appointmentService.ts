import axios from 'axios';
// Base URL ve instance patientService ile aynı mantıkta
const API_URL = 'http://localhost:8080/api';

const axiosInstance = axios.create({
  baseURL: API_URL,
});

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

// Types
export interface Doctor {
  id: string;
  name: string;
  branch: string;
  color?: string;
  // Backend alanları
  tcNo?: string;
  firstName?: string;
  lastName?: string;
  title?: string;
}

export interface Complaint {
  id: string;
  label: string;
  priority: 'URGENT' | 'CHRONIC' | 'NORMAL';
}

export interface Appointment {
  id: string;
  tcNo: string;
  fullName: string;
  phone?: string;
  gender?: string;
  bloodType?: string;
  doctor: string;
  doctorName: string;
  complaint: string;
  priority: 'URGENT' | 'CHRONIC' | 'NORMAL';
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'IN_PROGRESS';
  start?: Date; // Frontend helper
  end?: Date;   // Frontend helper
}

// API Functions

// Doktorları getir
export const getDoctors = async (): Promise<Doctor[]> => {
  try {
    const response = await axiosInstance.get<any[]>('/doctors');
    return response.data.map(d => ({
      id: d.id.toString(),
      name: `${d.title ? d.title + ' ' : ''}${d.firstName} ${d.lastName}`.trim(),
      branch: d.specialty || 'Genel',
      color: '#3b82f6', // Varsayılan mavi renk
      // Orijinal veriler
      tcNo: d.tcNo,
      firstName: d.firstName,
      lastName: d.lastName,
      title: d.title
    }));
  } catch (error) {
    console.error("Doktorlar yüklenirken hata:", error);
    return [];
  }
};

// Poliklinikleri getir
export const getClinics = async (): Promise<any[]> => {
    // const response = await axiosInstance.get('/clinics');
    return [];
};

// Şikayet listesini getir
export const getComplaints = async (): Promise<Complaint[]> => {
  try {
    const response = await axiosInstance.get('/complaints');
    // Backend'den gelen veriyi frontend formatına map et
    return response.data.map((c: any) => ({
      id: c.id.toString(),
      label: c.name || c.description, // Backend'deki alan adına göre ayarla
      priority: c.priority || 'NORMAL'
    }));
  } catch (error) {
    console.error("Şikayetler yüklenirken hata:", error);
    return [];
  }
}

// Randevuları getir (Tarih aralığına göre)
export const getAppointments = async (_startDate: string, _endDate: string): Promise<Appointment[]> => {
  // const response = await axiosInstance.get<Appointment[]>('/appointments', {
  //   params: { startDate, endDate }
  // });
  // return response.data;
  return [];
};

// Yeni randevu oluştur
export const createAppointment = async (data: any): Promise<Appointment> => {
   const response = await axiosInstance.post<Appointment>('/appointments/create', data);
   return response.data;
};

// Randevu durumunu güncelle (İptal, vb.)
export const updateAppointmentStatus = async (id: string, status: string): Promise<void> => {
    await axiosInstance.patch(`/appointments/${id}/status`, null, {
        params: { status }
    });
};
