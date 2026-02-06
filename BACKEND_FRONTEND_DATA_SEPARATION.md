# Backend vs Frontend Veri Ayrımı

## 🎯 Mimari Kararı

Projede veri iki katmana ayrılmıştır:

### 1️⃣ Backend Alanları (Değişmez - DB'den gelen)

```typescript
// PatientDTO - Veritabanından gelen ham veri
{
  id: number;
  tc_no: string; // ⚠️ snake_case (DB formatı)
  first_name: string; // ⚠️ snake_case (DB formatı)
  last_name: string; // ⚠️ snake_case (DB formatı)
  birth_date: string; // ⚠️ snake_case (DB formatı)
  gender: "ERKEK" | "KADIN";
}
```

**⚠️ ÖNEMLİ**: Bu alanların isimleri ve yapıları **asla değiştirilmemelidir**. Backend API ile uyumlu kalmalıdır.

### 2️⃣ Frontend Mock Alanları (Dinamik - UI için)

```typescript
// UI için eklenen alanlar
{
  status?: VisitStatus;       // Hasta durumu (WAITING, IN_PROGRESS, vb.)
  priority?: Priority;        // Öncelik (urgent, chronic, normal)
  complaint?: string;         // Şikayet
  protocolNo?: string;        // Protokol numarası
  arrivalTime?: string;       // Geliş saati
  phoneNumber?: string;       // Telefon
  bloodType?: string;         // Kan grubu
  vitals?: {...}             // Vital bulgular
}
```

**✅ Esneklik**: Bu alanlar frontend'de simüle edilir ve backend hazır olana kadar kullanılır.

## 📊 Veri Akışı

### Şu Anki Durum (Mock)

```
┌─────────────────┐
│  BACKEND_DATA   │  ← DB'den geliyormuş gibi (snake_case)
│  (PatientDTO)   │
└────────┬────────┘
         │
         │ enrichPatientData()
         ▼
┌─────────────────┐
│   MOCK_DATA     │  ← Frontend'de simüle edilen
│ (UI bilgileri)  │
└────────┬────────┘
         │
         │ Birleştir
         ▼
┌─────────────────┐
│    Patient      │  ← UI'da kullanılan tam veri
│  (camelCase)    │
└─────────────────┘
```

### Gerçek Backend Geldiğinde

```
┌─────────────────┐
│   REAL API      │  ← GET /api/patients
│  (Backend)      │
└────────┬────────┘
         │
         │ API Response (PatientDTO[])
         ▼
┌─────────────────┐
│ enrichPatient() │  ← snake_case → camelCase
│   + Mock Data   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    Patient      │  ← UI'da kullanılan
└─────────────────┘
```

## 🔧 Kod Örnekleri

### Backend Verisi (Değişmez)

```typescript
// src/services/patientService.ts
const BACKEND_PATIENTS: PatientDTO[] = [
  {
    id: 1,
    tc_no: "11111111111", // ✅ snake_case korunur
    first_name: "Yusuf", // ✅ snake_case korunur
    last_name: "Boz", // ✅ snake_case korunur
    birth_date: "1980-01-15", // ✅ snake_case korunur
    gender: "ERKEK",
  },
];
```

### Mock Verisi (Dinamik)

```typescript
const MOCK_DATA: MockPatientData[] = [
  {
    id: 1,
    status: 'IN_PROGRESS',     // ✨ UI için
    priority: 'normal',        // ✨ UI için
    complaint: 'Ateş',         // ✨ UI için
    protocolNo: '2402001',     // ✨ UI için
    arrivalTime: '09:30',      // ✨ UI için
    phoneNumber: '0532...',    // ✨ UI için
    bloodType: 'A+',           // ✨ UI için
    vitals: {...}              // ✨ UI için
  }
];
```

### Zenginleştirme Fonksiyonu

```typescript
const enrichPatientData = (dto: PatientDTO): Patient => {
  const mockData = MOCK_DATA.find((m) => m.id === dto.id);

  return {
    // Backend alanları (snake_case → camelCase)
    id: dto.id,
    tcNo: dto.tc_no, // ✅ Dönüşüm
    firstName: dto.first_name, // ✅ Dönüşüm
    lastName: dto.last_name, // ✅ Dönüşüm
    birthDate: dto.birth_date, // ✅ Dönüşüm
    gender: dto.gender,

    // Computed fields
    fullName: `${dto.first_name} ${dto.last_name}`,
    age: calculateAge(dto.birth_date),

    // Mock data ekle (varsa)
    ...(mockData && {
      status: mockData.status,
      priority: mockData.priority,
      complaint: mockData.complaint,
      // ... diğer mock alanlar
    }),
  };
};
```

## 🚀 Backend'e Geçiş Planı

### Adım 1: API Entegrasyonu

```typescript
// ÖNCE (Mock)
const BACKEND_PATIENTS: PatientDTO[] = [...];

// SONRA (Gerçek API)
export const getPatients = async (): Promise<Patient[]> => {
  const response = await axios.get<PatientDTO[]>('/api/patients');
  const enrichedPatients = response.data.map(enrichPatientData);
  return enrichedPatients;
};
```

### Adım 2: Mock Verileri Kaldır

```typescript
// MOCK_DATA artık gerekmez
// Backend'den status, complaint, vb. gelecek

// Veya kısmi mock devam edebilir:
const enrichPatientData = (dto: PatientDTO): Patient => {
  return {
    ...dto,
    // Backend'den gelen alanlar kullanılır
    // Eksik alanlar için fallback
    status: dto.status || "WAITING",
    priority: dto.priority || "normal",
  };
};
```

## 📝 Kurallar

### ✅ YAPILMASI GEREKENLER

1. Backend alanlarını **asla değiştirme** (id, tc_no, first_name, vb.)
2. Mock alanları **opsiyonel** tut (? işareti ile)
3. `enrichPatientData()` fonksiyonunu **her zaman kullan**
4. snake_case → camelCase dönüşümünü **koruma**

### ❌ YAPILMAMASI GEREKENLER

1. Backend alan isimlerini değiştirme (`tc_no` → `tcNumber` gibi DB'de değil!)
2. Mock ve backend verilerini karıştırma
3. Computed field'ları backend'e gönderme (fullName, age)

## 🔍 Debug

Mock verileri kontrol etmek için:

```typescript
import { getMockPatients } from "@/services/patientService";

const data = getMockPatients();
console.log("Backend:", data.backend); // DB formatı
console.log("Mock:", data.mock); // UI formatı
```

## 📚 İlgili Dosyalar

- `src/types/patient.ts` - Tip tanımlamaları
- `src/services/patientService.ts` - Mock servis
- `src/features/patients/patientSlice.ts` - Redux state

---

**Güncelleme**: 2026-02-05  
**Durum**: ✅ Backend alanları korundu, mock sistem kuruldu
