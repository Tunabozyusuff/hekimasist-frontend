import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import type { Patient } from '@/types/patient';
import * as patientService from '@/services/patientService';

interface PatientState {
  patients: Patient[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  isAddPatientDialogOpen: boolean;
  loading: boolean;
}

const initialState: PatientState = {
  patients: [],
  status: 'idle',
  error: null,
  isAddPatientDialogOpen: false,
  loading: false,
};

// 1. LİSTELEME (READ) - Mock Service kullanarak
export const fetchPatients = createAsyncThunk('patients/fetchPatients', async () => {
  // Mock service kullan (backend hazır olunca axios'a geçilecek)
  const patients = await patientService.getPatients();
  return patients;
});

// 2. EKLEME (CREATE)
export const addPatient = createAsyncThunk(
  'patients/addPatient', 
  async (newPatient: Partial<Patient>, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/patients', newPatient);
      return response.data;
    } catch (error: any) {
      // Backend'den gelen hata mesajını yakala
      const message = error?.response?.data?.message || error?.message || 'Hasta eklenirken bir hata oluştu';
      return rejectWithValue(message);
    }
  }
);

// 3. SİLME (DELETE) - YENİ
export const deletePatient = createAsyncThunk('patients/deletePatient', async (id: number) => {
  await axios.delete(`/api/patients/${id}`);
  return id; // Silinen ID'yi döndür
});

// 4. GÜNCELLEME (UPDATE) - YENİ
export const updatePatient = createAsyncThunk(
  'patients/updatePatient', 
  async (patient: Patient, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/patients/${patient.id}`, patient);
      return response.data;
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || 'Hasta güncellenirken bir hata oluştu';
      return rejectWithValue(message);
    }
  }
);

// 5. ARAMA (SEARCH) - YENİ
export const searchPatients = createAsyncThunk('patients/searchPatients', async (query: string) => {
  const url = query 
    ? `/api/patients/search?query=${query}`
    : '/api/patients'; // Kutu boşsa hepsini getir
  const response = await axios.get(url);
  return response.data;
});

const patientSlice = createSlice({
  name: 'patients',
  initialState,
  reducers: {
    resetPatients: (state) => {
      state.patients = [];
      state.status = 'idle';
      state.error = null;
    },
    setIsAddPatientDialogOpen: (state, action: { payload: boolean }) => {
      state.isAddPatientDialogOpen = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch - Loading states
      .addCase(fetchPatients.pending, (state) => {
        state.loading = true;
        state.status = 'loading';
      })
      .addCase(fetchPatients.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.loading = false;
        state.patients = action.payload;
      })
      .addCase(fetchPatients.rejected, (state, action) => {
        state.status = 'failed';
        state.loading = false;
        state.error = action.error.message || "Veriler yüklenemedi";
        
        // Eğer 403 veya 401 hatası varsa, kullanıcıyı uyarabiliriz
        if (action.error.message?.includes("403")) {
          state.error = "Yetkiniz yok veya oturum süreniz doldu.";
        }
      })
      // Add
      .addCase(addPatient.fulfilled, (state, action) => {
        state.patients.push(action.payload);
      })
      // Delete (Listeden çıkar)
      .addCase(deletePatient.fulfilled, (state, action) => {
        state.patients = state.patients.filter(p => p.id !== action.payload);
      })
      // Update (Listede bul ve değiştir)
      .addCase(updatePatient.fulfilled, (state, action) => {
        const index = state.patients.findIndex(p => p.id === action.payload.id);
        if (index !== -1) state.patients[index] = action.payload;
      })
      // Search (Listeyi arama sonucuyla değiştir)
      .addCase(searchPatients.fulfilled, (state, action) => {
        state.patients = action.payload;
      });
  },
});

export const { resetPatients, setIsAddPatientDialogOpen } = patientSlice.actions;

export default patientSlice.reducer;