# 🚀 Proje Durumu ve Backend Geliştirme Yol Haritası (Handover Document)

Bu doküman, frontend tarafında yapılan son güncellemeleri özetlemek ve backend tarafında yapılması gereken geliştirmeleri **Backend AI Asistanına** iletmek amacıyla hazırlanmıştır.

---

## 📅 Frontend Değişiklik Özeti

### 1. Randevu Sistemi Yenilendi (AppointmentPage)

Frontend tarafında `shadcn/ui` takvimi yerine, daha kapsamlı özelliklere sahip **FullCalendar** kütüphanesine geçiş yapıldı.

- **Teknoloji:** `@fullcalendar/react` (DayGrid, TimeGrid, List, Interaction pluginleri ile).
- **Görünümler:** Haftalık (Varsayılan), Günlük, Aylık ve Liste görünümleri aktifleştirildi.
- **Tasarım:** HBYS (Hastane Bilgi Yönetim Sistemi) standartlarına uygun, resmi ve modern bir arayüz tasarlandı.
- **Özellikler:**
  - Sürükle-bırak ile saat seçimi.
  - Randevu durumuna ve şikayet önceliğine göre renk kodlaması.
  - İstatistik kartları (Bugünkü randevular, Acil durumlar vb.).
  - Doktor ve Poliklinik bazlı filtreleme.

### 2. İstatistik ve Dashboard

- Randevu sayfasının üst kısmına gerçek zamanlı (mock veriye bağlı) istatistik kartları eklendi.

---

## 🛠️ Backend AI İçin Görev Listesi (Backend Tasks)

Şu anda frontend, `AppointmentPage.tsx` içerisinde statik **Mock Data** kullanmaktadır. Aşağıdaki veri yapılarının veritabanına taşınması ve ilgili API endpoint'lerinin oluşturulması gerekmektedir.

### 1. Veritabanı Güncellemeleri (Eksik Tablolar/Sütunlar)

Mevcut `Appointment` (Randevu) entity'sinin aşağıdaki alanları desteklediğinden emin olun veya yeni entity'ler oluşturun:

#### **A. Appointment Entity (Güncellenmeli/Oluşturulmalı)**

Frontend'in gönderdiği ve beklediği veri yapısı şöyledir:

- `priority`: **Enum** (`URGENT`, `CHRONIC`, `NORMAL`) - **YENİ ALAN**
  - _Frontend'de renk kodlaması buna göre yapılır (Kırmızı, Sarı, Mavi)._
- `complaint`: **String** - Hastanın şikayeti/semptomu (Örn: "Kalp Krizi Şüphesi").
- `status`: **Enum** (`SCHEDULED`, `COMPLETED`, `CANCELLED`, `IN_PROGRESS`) - **YENİ ALAN**
- `doctor_id` (veya `doctor` ilişkisi): Randevunun atandığı doktor.
- `patient_tc`: Hastanın TC Kimlik numarası (ilişki için).
- `start_date`: Randevu başlangıç zamanı (DateTime).
- `end_date`: Randevu bitiş zamanı (DateTime).

#### **B. Doctor Entity (Yeni/Mevcut)**

Frontend'de şu an hardcoded olan doktor listesi veritabanından gelmelidir:

- `id`: UUID veya Long
- `name`: String (Örn: "Dr. Ahmet Yılmaz")
- `branch`: String (Örn: "Dahiliye", "Kardiyoloji")
- `clinic_id`: Poliklinik ilişkisi
- `color`: String (Hex Code) - _Takvimde doktorun randevularını ayırt etmek için frontend bu alanı kullanır._

### 2. Gerekli API Endpoint'leri

Frontend'deki mock fonksiyonların yerini alacak endpoint'ler:

#### **Randevu Yönetimi**

- **GET** `/api/appointments`
  - _Parametreler:_ `startDate`, `endDate`, `doctorId`, `clinicId`
  - _Amaç:_ Takvim görünümü için belirtilen tarih aralığındaki randevuları getirmek.
- **POST** `/api/appointments/create`
  - _Payload:_
    ```json
    {
      "tcNo": "12345678901",
      "fullName": "...",
      "phone": "...",
      "doctor": "doctor_id",
      "complaint": "Baş Ağrısı",
      "priority": "NORMAL",
      "date": "2024-02-10",
      "time": "14:30"
    }
    ```
  - _Backend Validasyon:_ TC No kontrolü, doktorun o saatte müsaitlik kontrolü.

- **PATCH** `/api/appointments/{id}/status`
  - _Parametre:_ `status` (Query Param olarak: `?status=CANCELLED`)
  - _Amaç:_ Randevu iptali veya tamamlanması durumunda statü güncellemek.
- **PATCH** `/api/patients/{id}/status`
  - _Parametre:_ `status` (Query Param olarak: `?status=IN_PROGRESS`)
  - _Amaç:_ Hastanın muayene durumunu (Bekliyor, Muayenede, Tamamlandı) güncellemek.
  - _Not:_ Frontend bu isteği `axios.patch(url, null, { params: { status } })` şeklinde göndermektedir. Backend `@RequestParam` ile karşılamalıdır.

#### **Meta Veri (Dropdownlar İçin)**

- **GET** `/api/doctors`
  - Randevu formunda doktor seçimi için gereklidir.
- **GET** `/api/complaints` (Opsiyonel)
  - Şimdilik frontend'de sabit tutulabilir ancak dinamik olması istenirse "Şikayet Listesi" endpoint'i gerekir.

---

## 📌 Frontend'deki Önemli Mock Veriler

Backend geliştirilirken aşağıdaki dosyalardaki mock yapıları referans alınmalıdır:

1. **`src/pages/AppointmentPage.tsx`**:
   - `doctors` dizisi: Doktor listesi ve renk tanımları.
   - `complaintsList` dizisi: Şikayetler ve `priority` eşleşmeleri.
   - `generateMockAppointments`: Rastgele randevu üreten fonksiyon (bunun yerine DB verisi gelecek).

## 💡 Özet

Backend tarafında asıl öncelik; **Randevu Entity'sini zenginleştirmek (Priority, Status, Complaint alanları)** ve **FullCalendar'ın beklediği formatta (title, start, end, extendedProps) JSON dönen bir endpoint** hazırlamaktır.
