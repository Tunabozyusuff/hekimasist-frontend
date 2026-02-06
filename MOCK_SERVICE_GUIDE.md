# Mock Service Kullanım Kılavuzu

## 📋 Genel Bakış

Bu proje **backend olmadan** çalışabilmesi için mock (sahte) servis katmanı ile tasarlanmıştır. Gerçek bir API varmış gibi davranır ve tüm CRUD işlemlerini destekler.

## 🎯 Neden Mock Service?

- ✅ Backend hazır olmadan frontend geliştirme yapmak
- ✅ API'nin hazır olmasını beklemeden UI test etmek
- ✅ Offline çalışma imkanı
- ✅ Hızlı prototip geliştirme

## 📁 Dosya Yapısı

```
src/
├── types/
│   └── patient.ts          # TypeScript tip tanımlamaları
├── services/
│   └── patientService.ts   # Mock API servisi
└── features/patients/
    └── patientSlice.ts     # Redux state yönetimi
```

## 🔧 Kullanım Örnekleri

### 1. Tüm Hastaları Getirmek

```typescript
import { getPatients } from "@/services/patientService";

const loadPatients = async () => {
  try {
    const patients = await getPatients(); // 500ms delay ile
    console.log(patients);
  } catch (error) {
    console.error("Hastalar yüklenemedi:", error);
  }
};
```

### 2. Hasta Durumunu Güncellemek

```typescript
import { updatePatientStatus } from "@/services/patientService";

const callPatient = async (patientId: number) => {
  await updatePatientStatus(patientId, "IN_PROGRESS");
  // Hasta artık "muayenede" olarak işaretlendi
};
```

### 3. Yeni Hasta Eklemek

```typescript
import { createPatient } from "@/services/patientService";

const addNewPatient = async () => {
  const newPatient = await createPatient({
    tcNo: "12345678901",
    firstName: "Ali",
    lastName: "Veli",
    gender: "ERKEK",
    birthDate: "1990-01-01",
    complaint: "Baş ağrısı",
  });

  console.log("Yeni hasta eklendi:", newPatient);
};
```

### 4. Hasta Silmek

```typescript
import { deletePatient } from "@/services/patientService";

const removePatient = async (id: number) => {
  await deletePatient(id);
  console.log("Hasta silindi");
};
```

## 🔄 Redux ile Entegrasyon

Mock service Redux Toolkit ile birlikte kullanılır:

```typescript
// patientSlice.ts
import { createAsyncThunk } from "@reduxjs/toolkit";
import * as patientService from "@/services/patientService";

export const fetchPatients = createAsyncThunk("patients/fetchAll", async () => {
  const patients = await patientService.getPatients();
  return patients;
});
```

## ⏱️ Loading States

Tüm servis fonksiyonları setTimeout kullanarak gerçek API'yi simüle eder:

- `getPatients()` → 500ms delay
- `updatePatientStatus()` → 300ms delay
- `createPatient()` → 300ms delay
- `deletePatient()` → 300ms delay

Bu sayede UI'da loading göstergeleri test edilebilir.

## 📊 Mevcut Mock Veriler

Sistem başlangıçta 5 örnek hasta ile gelir:

1. **Yusuf Boz** (44, Ateş ve Öksürük) - Muayenede
2. **Ayşe Yılmaz** (65, Sırt Ağrısı) - Bekliyor (Öncelikli)
3. **Mehmet Demir** (28, Kontrol) - Tamamlandı
4. **Zeynep Kaya** (8, Boğaz Ağrısı) - Bekliyor (Acil)
5. **Ahmet Çelik** (52, Baş Ağrısı) - Bekliyor

## 🎨 Hasta Durumları

```typescript
type VisitStatus =
  | "WAITING" // Bekleme sırası
  | "IN_PROGRESS" // Muayenede
  | "COMPLETED" // Tamamlandı
  | "CANCELLED"; // İptal edildi
```

## 🔥 Öncelik Seviyeleri

```typescript
type Priority =
  | "urgent" // Acil (Kırmızı)
  | "chronic" // Kronik/Yaşlı (Turuncu)
  | "normal"; // Normal (Yeşil)
```

## 🚀 Backend'e Geçiş

Gerçek backend hazır olduğunda sadece `patientService.ts` dosyasını güncellemen yeterli:

```typescript
// ÖNCE (Mock)
export const getPatients = async (): Promise<Patient[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...MOCK_PATIENTS]), 500);
  });
};

// SONRA (Gerçek API)
export const getPatients = async (): Promise<Patient[]> => {
  const response = await axios.get("/api/patients");
  return response.data;
};
```

## 💡 İpuçları

1. **State Senkronizasyonu**: Mock data bellekte tutulduğu için sayfa yenilendiğinde kaybolur
2. **Debugging**: `getMockPatients()` ile mevcut veriyi kontrol edebilirsin
3. **Test**: Her işlem sonrası 300-500ms delay vardır - bunu test ederken göz önünde bulundur

## 📝 Notlar

- Mock service **development** için tasarlanmıştır
- Production'da mutlaka gerçek backend kullanılmalıdır
- Veriler browser memory'de tutulur, kalıcı değildir
- LocalStorage kullanılarak kalıcı hale getirilebilir (opsiyonel)

---

**Hazırlayan**: HekimAsist Geliştirme Ekibi  
**Güncelleme**: 2026-02-05
