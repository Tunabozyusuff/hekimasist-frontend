/**
 * Examination Page
 * 
 * Hasta muayene sayfası - Şu an boş, içerik eklenecek
 */

"use client"

import { useParams } from "react-router-dom"

export default function ExaminationPage() {
  const { patientId } = useParams<{ patientId: string }>()

  return (
    <div className="flex items-center justify-center h-[calc(100vh-200px)]">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-bold">Muayene Sayfası</h1>
        <p className="text-muted-foreground">
          Hasta ID: {patientId}
        </p>
        <p className="text-sm text-muted-foreground">
          İçerik yakında eklenecek...
        </p>
      </div>
    </div>
  )
}
