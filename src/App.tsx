import { useState, useEffect } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { fetchPatients } from './features/patients/patientSlice';
import type { AppDispatch } from './app/store';
import { Toaster } from "@/components/ui/sonner";
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard.tsx';
import PatientsPage from './pages/PatientsPage';
import ExaminationPage from './pages/ExaminationPage';

import AppointmentPage from './pages/AppointmentPage';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './components/dashboard/DashboardLayout';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const dispatch = useDispatch<AppDispatch>();

  /* Session Check Effect */
  useEffect(() => {
    const token = sessionStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setIsLoggedIn(true);
      
      // Load initial data
      dispatch(fetchPatients());
    }
    setIsLoading(false);
  }, [dispatch]);

  const handleLoginSuccess = () => {
      setIsLoggedIn(true);
      dispatch(fetchPatients()); 
  }

  // Session kontrolü devam ederken boş ekran göster
  if (isLoading) {
    return null;
  }

  if (!isLoggedIn) {
    return (
      <>
        <Toaster position="top-right" />
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Toaster position="top-right" />
      <Routes>
          <Route path="/login" element={!isLoggedIn ? <LoginPage onLoginSuccess={handleLoginSuccess} /> : <Navigate to="/dashboard" />} />
          
          <Route path="/dashboard" element={isLoggedIn ? <DashboardLayout /> : <Navigate to="/login" />}>
            <Route index element={<Dashboard />} />
            <Route path="patients" element={<PatientsPage />} /> 
            <Route path="examination/:patientId" element={<ExaminationPage />} />

            <Route path="appointments" element={<AppointmentPage />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  );
}

export default App;