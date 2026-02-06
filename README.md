# 🏥 HekimAsist - Hasta Yönetim Sistemi

**HekimAsist**, doktorların hasta kayıtlarını güvenli ve hızlı bir şekilde yönetmesini sağlayan modern bir web uygulamasıdır.

## 🎯 Temel Özellikler

### Güvenli Kimlik Doğrulama

- TC Kimlik No ile giriş sistemi
- JWT token tabanlı oturum yönetimi
- SessionStorage ile otomatik oturum sonlandırma (tarayıcı kapanınca token silinir)
- Kullanıcı adı ve soyadı görüntüleme

### Hasta Yönetimi (CRUD)

- Yeni hasta ekleme (TC No, Ad, Soyad, Cinsiyet, Doğum Tarihi)
- Hasta bilgilerini güncelleme
- Hasta silme
- Gerçek zamanlı arama (İsim, Soyad, TC No)
- TC No duplicate kontrolü (aynı TC ile ikinci kayıt engellenir)

### Kullanıcı Deneyimi

- Shadcn/UI bileşenleri ile modern arayüz
- Sonner toast bildirimleri (başarı/hata mesajları)
- Responsive tasarım
- Dark mode desteği

## 🛠️ Teknoloji Stack

### Frontend

- **React 18** + TypeScript
- **Redux Toolkit** (State Management)
- **Vite** (Build Tool)
- **TailwindCSS** + Shadcn/UI
- **Axios** (HTTP Client)

### Backend

- **Spring Boot** (REST API)
- **Spring Security** + JWT Authentication
- **PostgreSQL** (Veritabanı)
- **GlobalExceptionHandler** (Merkezi hata yönetimi)
- **@Transactional** (Veri bütünlüğü)

## 🔐 Güvenlik ve Validasyon

### Frontend Katmanı

- 11 haneli TC No validasyonu (sadece rakam)
- Form validasyonları (required fields)
- Session-based token storage
- Otomatik token header ekleme

### Backend Katmanı

- JWT ile kimlik doğrulama
- Role-based authorization (DOKTOR, ADMIN)
- TC No unique constraint
- GlobalExceptionHandler ile anlamlı hata mesajları
- @Transactional ile veri bütünlüğü

### İş Mantığı Kontrolleri

- Duplicate TC kontrolü (BusinessException)
- Validasyon hataları (@Size, @Pattern)
- CORS yapılandırması
- RESTful API standartları

## 🚀 Kurulum

### Frontend

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev
```

### Backend

Backend için Spring Boot uygulamasını çalıştırın. Varsayılan port: `8080`

## 📡 API Endpoints

- `POST /api/auth/login` - Giriş (TC No + Şifre → Token + Ad/Soyad)
- `GET /api/patients` - Tüm hastaları listele
- `POST /api/patients` - Yeni hasta ekle
- `PUT /api/patients/{id}` - Hasta güncelle
- `DELETE /api/patients/{id}` - Hasta sil

## 🎨 Özellikler

- **Merkezi Hata Yönetimi**: Backend'den gelen hata mesajları Redux üzerinden yakalanır ve Sonner ile kullanıcıya gösterilir
- **Akıllı Bildirimler**: TC duplicate hatası için özel mesaj, diğer hatalar için backend'in gönderdiği mesaj
- **Veri Bütünlüğü**: Frontend ve Backend çift katmanlı validasyon
- **Kullanıcı Dostu**: Anlamlı hata mesajları ve başarı bildirimleri

---

**Not**: Bu proje, sağlık sektörünün ihtiyaçlarına uygun, güvenli ve kullanıcı dostu bir hasta takip sistemi sunmaktadır.
