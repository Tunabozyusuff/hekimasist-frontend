/**
 * PatientsPage
 * 
 * Hasta listesi sayfası - Tab sistemi DataTable toolbar'ında
 */

"use client"

import * as React from "react"
import { DataTable } from "@/components/data-table"
import { useSelector, useDispatch } from 'react-redux'
import type { RootState, AppDispatch } from '@/app/store'
import { fetchPatients } from "@/features/patients/patientSlice"
import { useSearchParams } from "react-router-dom"

export default function PatientsPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { patients: backendPatients } = useSelector((state: RootState) => state.patients)
  const [searchParams, setSearchParams] = useSearchParams()

  // Sayfa yüklendiğinde verileri çek
  React.useEffect(() => {
    dispatch(fetchPatients())
  }, [dispatch])
  
  // Sadece Backend verisini kullan
  const patients = React.useMemo(() => {
    return backendPatients.map(p => ({
      ...p,
      priority: p.priority || 'NORMAL', // Backend'den priority yoksa NORMAL yap
      status: p.status || 'WAITING',
    }))
  }, [backendPatients])

  // URL'den tab bilgisini al, varsayılan 'waiting' olsun
  const currentTab = (searchParams.get("tab") as 'all' | 'waiting' | 'in-progress' | 'completed') || 'waiting'

  // Tab değiştirme fonksiyonu - URL'i günceller
  const handleTabChange = (tab: 'all' | 'waiting' | 'in-progress' | 'completed') => {
    setSearchParams({ tab })
  }

  // Durumlara göre filtreleme
  const filteredPatients = React.useMemo(() => {
    switch (currentTab) {
      case 'all':
        return patients
      case 'waiting':
        return patients.filter(p => p.status === 'WAITING' || !p.status)
      case 'in-progress':
        return patients.filter(p => p.status === 'IN_PROGRESS')
      case 'completed':
        return patients.filter(p => p.status === 'COMPLETED')
      default:
        return patients
    }
  }, [patients, currentTab])

  // Sayaçlar
  const counts = React.useMemo(() => ({
    all: patients.length,
    waiting: patients.filter(p => p.status === 'WAITING' || !p.status).length,
    inProgress: patients.filter(p => p.status === 'IN_PROGRESS').length,
    completed: patients.filter(p => p.status === 'COMPLETED').length,
  }), [patients])

  return (
    <div className="p-6">
      <DataTable 
        data={filteredPatients} 
        currentTab={currentTab}
        onTabChange={handleTabChange}
        tabCounts={counts}
      />
    </div>
  )
}
