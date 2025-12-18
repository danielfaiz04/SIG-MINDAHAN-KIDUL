# SIG Desa Mindahan Kidul

Sistem Informasi Geografis (SIG) berbasis web untuk Desa Mindahan Kidul dengan fitur CRUD menggunakan PHP + MySQL.

## 📋 Fitur

### Public Site
- 🗺️ **Peta Interaktif** dengan Leaflet.js
- 📍 **Marker Fasilitas Umum** dengan info lengkap
- 🛣️ **Layer Jalan** dan **Penggunaan Lahan**
- 🔍 **Pencarian & Filter** data fasilitas
- 📊 **Export Data** (CSV & GeoJSON)
- 🌓 **Dark/Light Mode**
- 📱 **Fully Responsive**

### Admin Panel
- ✏️ **CRUD Fasilitas Umum** (Create, Read, Update, Delete)
- 🗺️ **Manajemen Batas Desa**
- 🛣️ **Manajemen Data Jalan**
- 🏞️ **Manajemen Penggunaan Lahan**
- 🎨 **Modern UI** dengan dark mode
- 📱 **Responsive Design**

## 🚀 Instalasi & Setup

### Prerequisites
- **Laragon** (sudah include Apache, PHP, MySQL)
- atau **XAMPP/WAMP** sebagai alternatif
- Web Browser modern (Chrome, Firefox, Edge)

### Langkah Instalasi

#### 1. Clone/Extract Project
```bash
# Letakkan project di folder Laragon
C:\laragon\www\SIG Mindahan Kidul\
```

#### 2. Setup Database

**Opsi A: Menggunakan phpMyAdmin**
1. Buka Laragon → klik **"Database"** → phpMyAdmin akan terbuka
2. Klik tab **"SQL"**
3. Copy seluruh isi file `backend/database.sql`
4. Paste di SQL query box
5. Klik **"Go"**

**Opsi B: Menggunakan MySQL Command Line**
```bash
# Buka terminal/cmd di folder project
mysql -u root -p

# Di MySQL prompt, paste isi database.sql
# Atau import langsung:
source backend/database.sql
```

**Verifikasi Database:**
```sql
USE sig_mindahan_kidul;
SHOW TABLES;
-- Seharusnya muncul 4 tabel: facilities, village_boundary, roads, land_use

SELECT COUNT(*) FROM facilities;
-- Seharusnya return 12 facilities
```

#### 3. Konfigurasi Database (Opsional)
Jika kredensial MySQL Anda berbeda dari default, edit file `backend/config.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');  // Ganti jika ada password
define('DB_NAME', 'sig_mindahan_kidul');
```

#### 4. Jalankan Aplikasi

**Menggunakan Laragon:**
1. Buka Laragon
2. Klik **"Start All"**
3. Buka browser, akses:
   - **Public Site**: `http://localhost/SIG%20Mindahan%20Kidul/`
   - **Admin Panel**: `http://localhost/SIG%20Mindahan%20Kidul/admin.html`

**Menggunakan XAMPP:**
1. Start Apache dan MySQL
2. Akses sama seperti di atas

## 📖 Panduan Penggunaan

### Public Site
1. Buka `http://localhost/SIG%20Mindahan%20Kidul/`
2. Navigasi menggunakan menu navbar
3. Lihat peta interaktif di section "Peta"
4. Klik marker untuk melihat detail fasilitas
5. Gunakan toggle untuk show/hide layer
6. Export data di section "Data"

### Admin Panel
1. Buka `http://localhost/SIG%20Mindahan%20Kidul/admin.html`
2. Gunakan sidebar untuk navigasi antar tab
3. **Manajemen Fasilitas:**
   - Klik "Tambah Fasilitas" untuk menambah data baru
   - Klik "Edit" untuk mengubah data
   - Klik "Hapus" untuk menghapus data
4. **Manajemen Batas Desa:**
   - View koordinat batas desa saat ini
   - Edit jika diperlukan
5. **Manajemen Jalan & Lahan:**
   - View, edit, atau hapus data jalan dan penggunaan lahan

## 🔧 Struktur Project

```
SIG Mindahan Kidul/
├── backend/
│   ├── api/
│   │   ├── facilities.php      # API CRUD fasilitas
│   │   ├── boundary.php         # API batas desa
│   │   ├── roads.php            # API jalan
│   │   └── landuse.php          # API penggunaan lahan
│   ├── config.php               # Konfigurasi database
│   └── database.sql             # Schema & data SQL
├── admin/
│   ├── admin.css                # Styling admin panel
│   └── admin.js                 # JavaScript admin panel
├── css/
│   └── style.css                # Styling public site
├── js/
│   ├── app.js                   # JavaScript public site
│   └── data.js                  # Fallback data (backup)
├── admin.html                   # Halaman admin
├── index.html                   # Halaman public
└── README.md                    # File ini
```

## 🌐 API Documentation

### Base URL
```
http://localhost/SIG%20Mindahan%20Kidul/backend/api/
```

### Facilities API

**GET** `/facilities.php` - Get all facilities
```json
Response: {
  "success": true,
  "data": [...]
}
```

**GET** `/facilities.php?id=1` - Get specific facility

**POST** `/facilities.php` - Create facility
```json
Request Body: {
  "name": "Facility Name",
  "category": "Pendidikan",
  "description": "Description",
  "latitude": -6.648,
  "longitude": 110.752,
  "icon": "book"
}
```

**PUT** `/facilities.php` - Update facility
```json
Request Body: {
  "id": 1,
  "name": "Updated Name",
  ...
}
```

**DELETE** `/facilities.php?id=1` - Delete facility

### Boundary API
- **GET** `/boundary.php` - Get boundary coordinates
- **PUT** `/boundary.php` - Update boundary

### Roads API
- **GET** `/roads.php` - Get all roads
- **POST** `/roads.php` - Create road
- **PUT** `/roads.php` - Update road
- **DELETE** `/roads.php?id=1` - Delete road

### Land Use API
- **GET** `/landuse.php` - Get all land use areas
- **POST** `/landuse.php` - Create area
- **PUT** `/landuse.php` - Update area
- **DELETE** `/landuse.php?id=1` - Delete area

## ❗ Troubleshooting

### Database Connection Error
```
Error: Connection failed: Access denied
```
**Solution:** Check kredensial di `backend/config.php`

### API Returns Empty Data
```
{ "success": true, "data": [] }
```
**Solution:** Pastikan database sudah di-import dengan benar

### CORS Error di Console
```
Access to fetch at '...' has been blocked by CORS policy
```
**Solution:** Pastikan CORS headers sudah di-set di `backend/config.php` (sudah include by default)

### 404 Not Found untuk API
**Solution:** 
- Pastikan Apache sudah running
- Check path API di `admin/admin.js` sesuai dengan struktur folder
- Pastikan mod_rewrite enabled (biasanya default di Laragon)

### Data Tidak Muncul di Peta
**Solution:**
1. Buka browser console (F12)
2. Check error messages
3. Pastikan API response sukses
4. Verify koordinat latitude/longitude benar

## 🛠️ Development

### Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Map Library:** Leaflet.js
- **Backend:** PHP 7.4+
- **Database:** MySQL 5.7+
- **Icons:** Feather Icons
- **Fonts:** Google Fonts (Inter)

### Browser Support
- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

## 📝 License

Copyright © 2024 SIG Desa Mindahan Kidul. All rights reserved.

## 👨‍💻 Author

Developed for Desa Mindahan Kidul, Kecamatan Batealit, Kabupaten Jepara

---

**Catatan:** Untuk production deployment, pastikan menambahkan:
- ✅ Sistem autentikasi untuk admin panel
- ✅ Input validation yang lebih ketat
- ✅ Backup database berkala
- ✅ HTTPS/SSL certificate
- ✅ Rate limiting untuk API
