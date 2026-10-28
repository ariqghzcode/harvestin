# 🌾 HarvestIn

> **Platform B2B Agrikultur Digital Penghubung Langsung Petani Lokal (*First Supplier*) & Pelaku UMKM Se-Indonesia**

HarvestIn adalah platform digital berbasis lokasi (*location-based service*) yang memotong rantai tengkulak berbelit (3–5 perantara) untuk menghadirkan kepastian pasar bagi petani lokal dan bahan baku pangan segar berharga adil bagi pelaku UMKM (Warung Makan, Toko Kelontong, Usaha Katering, dan Kafe).

---

## 📑 Daftar Isi
1. [Fitur & Keunggulan Utama](#-fitur--keunggulan-utama)
2. [Teknologi yang Digunakan (Tech Stack)](#-teknologi-yang-digunakan-tech-stack)
3. [Prasyarat Sistem (Prerequisites)](#-prasyarat-sistem-prerequisites)
4. [Panduan Instalasi & Menjalankan Aplikasi (Langkah demi Langkah)](#-panduan-instalasi--menjalankan-aplikasi-langkah-demi-langkah)
5. [Arsitektur & Panduan Menjalankan Pengujian (Testing)](#-arsitektur--panduan-menjalankan-pengujian-testing)
   - [A. Pengujian Unit Backend (Backend Unit Test)](#a-pengujian-unit-backend-backend-unit-test)
   - [B. Pengujian E2E Frontend Playwright (Frontend E2E Test)](#b-pengujian-e2e-frontend-playwright-frontend-e2e-test)
   - [C. Perintah Orchestrasi dari Folder Utama (Root)](#c-perintah-orchestrasi-dari-folder-utama-root)
6. [Struktur Folder Proyek](#-struktur-folder-proyek)
7. [Daftar Endpoint API Utama](#-daftar-endpoint-api-utama)
8. [Tanya Jawab & Pemecahan Masalah (Troubleshooting)](#-tanya-jawab--pemecahan-masalah-troubleshooting)

---

## 🌟 Fitur & Keunggulan Utama

1. **📍 Peta Geospasial Radius Terdekat (Proximity Map):**
   - Menemukan kebun petani lokal di sekitar titik koordinat UMKM dalam radius dinamis (`< 5 km`, `< 15 km`, `< 20 km`, hingga `50 km`).
   - Peta interaktif menggunakan Leaflet.js dengan penanda visual status panen *Ready Stock* 🌿 dan *Pre-Order Musiman* 🗓️.
2. **🔄 Manajemen Siklus Panen (Reguler vs Musiman):**
   - *Panen Reguler:* Komoditas harian siap petik (cabai, bawang, sayuran hijau hidroponik).
   - *Panen Musiman:* Komoditas iklim tertentu (mangga, durian) lengkap dengan estimasi tanggal panen raya dan kuota *pre-order*.
3. **🤝 Sistem Kesepakatan Harga Dua Arah (Model inDrive):**
   - Menghindari belanja keranjang harga mati (*fixed checkout*).
   - UMKM mengajukan volume kebutuhan dan target harga tawar $\rightarrow$ Petani dapat menerima langsung atau mengajukan harga titik temu (*counter-offer*) $\rightarrow$ Kesepakatan terkunci (*Deal Locked*).
   - **0% Biaya Admin Platform:** Pelunasan langsung saat serah terima (*COD Tunai* atau *Transfer Bank Langsung* setelah cek timbangan dan fisik).
4. **⭐ Ulasan Terverifikasi & Penilaian 3 Kriteria Mutu:**
   - Hanya UMKM dengan nomor order transaksi riil yang dapat memberi ulasan (*100% Pembeli Riil*).
   - Penilaian berbasis 3 kriteria: **Kesegaran Produk**, **Akurasi Grade Sortir**, dan **Ketepatan Waktu**.
   - Dilengkapi bukti foto timbangan/produk fisik yang tersimpan aman di MinIO Object Storage serta fitur tanggapan resmi petani.
5. **🔐 Autentikasi Pengguna & Kontrol Akses Berbasis Peran (RBAC - Role-Based Access Control):**
   - Mendukung registrasi dan login terpisah dengan otorisasi JWT untuk 3 peran (*Role*):
     - **`umkm`**: Pelaku usaha kuliner/warung makan (otomatis terhubung dengan profil warung & kecamatan).
     - **`farmer`**: Petani pemasok pangan / kelompok tani (otomatis terhubung dengan profil kebun & poktan).
     - **`admin`**: Administrator pengelola platform.
   - Dilengkapi tombol cepat *1-Click Demo Login* di antarmuka modal untuk kemudahan demonstrasi pengujian.

---

## 🛠️ Teknologi yang Digunakan (Tech Stack)

| Bagian | Teknologi | Peran |
| :--- | :--- | :--- |
| **Frontend** | Next.js 16 (React 19, TypeScript, Tailwind CSS v4) | Antarmuka web responsif, modern, dan ramah seluler |
| **Peta Interaktif** | Leaflet.js (OpenStreetMap) | Peta spasial interaktif tanpa biaya kuota API pihak ketiga |
| **Testing E2E Frontend** | Playwright (`frontend/e2e/`) | Pengujian alur pengguna di browser, simulasi peta, modal inDrive, dan visual slowMo |
| **Backend API** | Express.js (Node.js - JavaScript Murni) | RESTful API cepat, modular, dan terstruktur |
| **Testing Unit Backend** | Node.js Native Test Runner (`node --test`) | Pengujian unit 100% independen tanpa browser untuk service, endpoint, dan validasi |
| **ORM & Database** | Sequelize ORM + PostgreSQL | Relasi entitas data, integritas transaksi, dan kueri jarak Haversine |
| **Penyimpanan Media** | MinIO Object Storage (S3 Compatible) | Tempat penyimpanan foto komoditas, kebun, avatar, dan bukti ulasan |
| **Penanganan Berkas** | Express Multer (`memoryStorage`) | Validasi berkas (JPG/PNG/WEBP, maks 5 MB) tanpa menyampah di disk server |

---

## 📋 Prasyarat Sistem (Prerequisites)

Sebelum memulai, pastikan perangkat Anda telah terpasang:
- **Node.js** versi **18.x** ke atas (Direkomendasikan Node.js v20 atau v24)  
  *Cek versi di terminal:* `node -v`
- **Git**  
  *Cek versi di terminal:* `git --version`
- **PostgreSQL** aktif di port `5432`  
  *Pastikan Anda telah membuat database bernama `harvestin_db` di PostgreSQL.*
- **MinIO Object Storage** aktif di port `9000` (API S3) dan `9001` (Web Console)

---

## 🚀 Panduan Instalasi & Menjalankan Aplikasi (Langkah demi Langkah)

Ikuti langkah-langkah mudah di bawah ini untuk menjalankan aplikasi dari nol:

### Langkah 1: Kloning Repositori
Buka terminal dan unduh proyek:
```bash
git clone git@github.com:ariqghzcode/harvestin.git
cd harvestin
```

### Langkah 2: Konfigurasi Berkas Lingkungan (`backend/.env`)
Masuk ke direktori `backend` dan periksa berkas `.env` (atau salin dari `.env.example` jika belum ada):
```bash
cp backend/.env.example backend/.env
```

Pastikan isi berkas `backend/.env` sesuai dengan konfigurasi PostgreSQL dan MinIO di komputer Anda:
```env
# Server
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Basis Data PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=harvestin_db
DB_USER=postgres
DB_PASSWORD=postgres
DB_DIALECT=postgres

# MinIO Object Storage (S3)
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET_NAME=harvestin-media

# Keamanan JWT
JWT_SECRET=super_secret_jwt_key_harvestin_change_in_production_2026
JWT_EXPIRES_IN=7d
```

### Langkah 3: Instalasi Dependensi
Jalankan instalasi dependensi untuk seluruh modul:
```bash
# 1. Instal dependensi root
npm install

# 2. Instal dependensi backend API
npm --prefix backend install

# 3. Instal dependensi frontend Next.js (termasuk Playwright E2E)
npm --prefix frontend install
```

### Langkah 4: Migrasi Basis Data & Persiapan Media MinIO
Jalankan satu perintah berikut dari folder utama (*root*):
```bash
npm run db:migrate
```
Perintah ini secara otomatis akan:
1. Menguji koneksi ke server PostgreSQL.
2. Menginisialisasi bucket MinIO `harvestin-media` beserta folder penataan (`farms/`, `commodities/`, `reviews/`, `avatars/`) dan foto sampel terverifikasi.
3. Menjalankan migrasi resmi tabel basis data menggunakan **Sequelize CLI**.
4. Menginjeksi data awal (*seeder*) profil UMKM (Warung Bu Siti), 4 Petani Tangan Pertama (Pak Asep, Ibu Warsini, Pak Dadang, Kang Yayan), komoditas panen, dan contoh ulasan riil.

### Langkah 5: Menjalankan Server Aplikasi
Buka dua jendela terminal untuk menjalankan backend dan frontend secara bersamaan:

**Terminal 1 (Backend API):**
```bash
npm run dev:backend
```
> Server backend Express.js akan aktif di: **`http://localhost:5000`**  
> *Endpoint Healthcheck:* `http://localhost:5000/health`

**Terminal 2 (Frontend Web Next.js):**
```bash
npm run dev:frontend
```
> Aplikasi web HarvestIn akan aktif di: **`http://localhost:3000`**

Buka peramban (*browser*) Anda dan kunjungi `http://localhost:3000`. Aplikasi HarvestIn siap digunakan! 🎉

---

## 🧪 Arsitektur & Panduan Menjalankan Pengujian (Testing)

Arsitektur pengujian pada HarvestIn telah dipisahkan secara modular dan rapi sesuai tanggung jawab masing-masing domain:
- **Backend:** Menggunakan **Unit Test murni** menggunakan *Node.js Native Test Runner* (`node --test`), tanpa ketergantungan peramban (*headless & browserless*), berfokus pada logika bisnis, integritas data, kueri geospasial, dan skenario kegagalan.
- **Frontend:** Menggunakan **Playwright E2E Test Suite** yang berlokasi di `frontend/e2e/`, berfokus pada pengujian integrasi antarmuka peramban (*user journey*), rendering peta Leaflet, slider radius, modal tawar inDrive, ulasan mutu, serta pengujian integrasi API backend.

```
                    ┌──────────────────────────────────────────┐
                    │            HARVESTIN TESTING             │
                    └─────────────────────┬────────────────────┘
                                          │
                  ┌───────────────────────┴────────────────────────┐
                  ▼                                                ▼
     ┌────────────────────────┐                       ┌────────────────────────┐
     │      BACKEND API       │                       │     FRONTEND WEB       │
     │     (Unit Testing)     │                       │     (E2E Testing)      │
     ├────────────────────────┤                       ├────────────────────────┤
     │ • node:test Native     │                       │ • Playwright Runner    │
     │ • backend/tests/       │                       │ • frontend/e2e/        │
     │ • 31 Assertion Tests   │                       │ • 24 Browser Tests     │
     │ • Durasi: ~1 detik     │                       │ • Headed Slow-Motion   │
     │ • farmers.test.js      │                       │ • harvestin-ui.spec.js │
     │ • orders.test.js       │                       │ • api-scenarios.spec.js│
     │ • reviews.test.js      │                       │ • playwright.config.js │
     │ • security.test.js     │                       └────────────────────────┘
     └────────────────────────┘
```

---

### A. Pengujian Unit Backend (Backend Unit Test)

Pengujian unit backend berada di `backend/tests/` dan menguji endpoint API, sanitasi masukan, skenario gagal, serta alur tawar-menawar secara cepat.

**Cara Menjalankan dari Folder Utama (Root):**
```bash
npm run test:unit
```

**Cara Menjalankan Langsung dari Direktori `backend/`:**
```bash
cd backend
npm test
# atau jalankan file spesifik:
node --test tests/farmers.test.js
node --test tests/orders.test.js
node --test tests/reviews.test.js
node --test tests/security.test.js
```

**Cakupan Unit Test Backend (31 Pengujian, 100% Lulus):**
- **`farmers.test.js`:** Pencarian radius Haversine (`< 20 km`), filter siklus reguler vs musiman, filter kategori, penolakan koordinat tidak valid (lat > 90, lng > 180, non-numerik, radius negatif/nol).
- **`orders.test.js`:** Alur 4 langkah inDrive (Step 1 Bid UMKM $\rightarrow$ Step 2 Counter-Offer Petani $\rightarrow$ Step 3 Accept Deal Locked $\rightarrow$ Step 4 Retrieval Detail), penolakan input kosong, kuantitas negatif, penawaran 0, dan 404 order tak dikenal.
- **`reviews.test.js`:** Rincian 3 kriteria mutu (kesegaran, akurasi grade sortir, ketepatan waktu), penolakan review tanpa `orderId` riil, validasi rating 1–5, dan tanggapan resmi petani.
- **`security.test.js`:** Healthcheck service, pesan selamat datang, header keamanan Helmet, dan penanganan format error 404 terstruktur.

---

### B. Pengujian E2E Frontend Playwright (Frontend E2E Test)

Pengujian end-to-end berbasis Playwright berada di `frontend/e2e/` dengan konfigurasi di `frontend/playwright.config.js`.

> [!NOTE]  
> Pastikan server backend (`http://localhost:5000`) dan frontend (`http://localhost:3000`) sedang berjalan sebelum menjalankan pengujian E2E.

**1. Menjalankan Mode Headless (Cepat di Balik Layar):**
```bash
# Dari root:
npm run test:e2e

# Atau langsung dari frontend:
cd frontend
npm run test:e2e
```

**2. Menjalankan Mode Visual (Headed dengan Slow-Motion):**
Mode ini akan membuka jendela peramban Google Chrome asli dan memperlambat setiap klik dan ketikan otomatis (jeda 1 detik per aksi), sehingga Anda dapat mengamati demonstrasi alur sistem dengan sangat nyaman:
```bash
# Dari root:
npm run test:e2e:headed

# Atau langsung dari frontend:
cd frontend
npm run test:e2e:headed
```

**3. Menjalankan Playwright Interactive UI:**
Membuka dashboard grafis interaktif bawaan Playwright untuk inspeksi langkah per langkah (*time-travel debugging*):
```bash
npm run test:e2e:ui
```

> [!TIP]
> **Mengatur Kecepatan Jeda Mode Headed (SlowMo):**  
> Anda dapat menentukan durasi jeda kustom (dalam milidetik) menggunakan variabel `SLOWMO`:
> ```powershell
> # Di PowerShell Windows (misal jeda 1,5 detik per aksi):
> $env:SLOWMO=1500; npm run test:e2e:headed
> ```

**Cakupan E2E Playwright Frontend (24 Pengujian, 100% Lulus):**
- **Flow 1 UI:** Verifikasi Header, Logo Brand HarvestIn, Badge B2B, Alamat Lokasi Warung Bu Siti, dan Tombol Notifikasi Deal Aktif.
- **Flow 2 UI:** Inisialisasi peta interaktif Leaflet.js, layer OpenStreetMap, dan indikator jumlah petani yang ditemukan.
- **Flow 3 UI:** Interaksi FilterBar (Radius Slider dinamis, Tab Musiman/Reguler, Dropdown Kategori Komoditas, dan Tombol Reset Filter).
- **Flow 4 UI:** Alur lengkap negosiasi inDrive (Membuka modal, isi kuantitas & harga tawar, kalkulasi total otomatis, terima respon balik petani, dan tombol *Deal Locked*).
- **Flow 5 UI:** Modal ulasan terverifikasi, badge 100% Pembeli Riil, dan 3 kriteria mutu produk.
- **API Integration Scenarios:** 19 skenario integrasi API yang memverifikasi sinkronisasi frontend dengan backend.

---

### C. Perintah Orchestrasi dari Folder Utama (Root)

Untuk memudahkan operasional sehari-hari, berkas `package.json` di root workspace telah disinkronkan dengan rute perintah berikut:

| Perintah Root | Tujuan | Keterangan |
| :--- | :--- | :--- |
| **`npm test`** | `test:unit` && `test:e2e` | Menjalankan seluruh pengujian (Backend Unit + Frontend E2E) secara berurutan. |
| **`npm run test:unit`** | `backend/tests/` | Khusus menjalankan 31 Unit Test backend murni (`node --test`). |
| **`npm run test:e2e`** | `frontend/e2e/` | Khusus menjalankan 24 Playwright E2E test di folder frontend (Headless). |
| **`npm run test:e2e:headed`** | `frontend/e2e/` (Visual) | Menjalankan Playwright E2E dengan browser visual Chrome & jeda SlowMo. |
| **`npm run test:e2e:ui`** | Playwright UI Dashboard | Membuka antarmuka interaktif Playwright untuk time-travel debugging. |

---

## 📁 Struktur Folder Proyek

```text
harvestin/
├── backend/                             # Server Express.js (JavaScript Murni)
│   ├── src/
│   │   ├── config/                      # Konfigurasi Database PostgreSQL & MinIO S3
│   │   ├── controllers/                 # Logika Bisnis (Auth, Petani, Order Bidding, Ulasan)
│   │   ├── middlewares/                 # Multer Upload (MemoryStorage), Auth JWT, RBAC, Error Handler
│   │   ├── migrations/                  # Berkas Migrasi Sequelize CLI
│   │   ├── models/                      # Model Data Sequelize (User, Farmer, Order, Review, UMKM)
│   │   ├── routes/                      # Rute API RESTful (/api/v1)
│   │   ├── scripts/                     # Script Migrasi (migrate.js) & MinIO (setupMinio.js)
│   │   └── seeders/                     # Data Awal Petani, UMKM, dan Komoditas
│   ├── tests/                           # 🧪 KHUSUS UNIT TEST BACKEND (node --test)
│   │   ├── auth.test.js                 # Unit Test: Registrasi, Login, Validasi & RBAC
│   │   ├── farmers.test.js              # Unit Test: Pencarian Geospasial & Filter
│   │   ├── orders.test.js               # Unit Test: Alur inDrive Bidding & Deal Locked
│   │   ├── reviews.test.js              # Unit Test: Ulasan Terverifikasi & 3 Kriteria
│   │   ├── security.test.js             # Unit Test: Healthcheck, Helmet & 404 Handler
│   │   └── testHelper.js                # Helper Inisialisasi Server Uji Mandiri
│   ├── .env.example                     # Contoh Konfigurasi Environment Backend
│   ├── package.json                     # Dependensi Backend & Script Unit Test
│   └── server.js                        # Entrypoint Server Backend
│
├── frontend/                            # Klien Web Next.js (TypeScript + Tailwind)
│   ├── e2e/                             # 🎭 KHUSUS PLAYWRIGHT E2E TEST SUITE
│   │   ├── auth-rbac.spec.js            # E2E Test: Auth Modal, Halaman Login/Register, 1-Click Demo & RBAC
│   │   ├── harvestin-ui.spec.js         # 5 Alur Pengguna Peta, Bidding & Review UI
│   │   └── api-scenarios.spec.js        # 19 Skenario Sukses & Gagal Integrasi API
│   ├── playwright.config.js             # Konfigurasi Playwright & Jeda Slow-Motion
│   ├── public/
│   │   └── illustration-auth.png        # Ilustrasi Alokasi Panen Adil dari login_template
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx               # Root Layout dengan AuthProvider
│   │   │   ├── page.tsx                 # Beranda Peta Geospasial & Komoditas
│   │   │   ├── login/page.tsx           # Halaman Login & Register (Sesuai login_template/code.html)
│   │   │   └── register/page.tsx        # Redirect ke /login?mode=register
│   │   ├── components/
│   │   │   ├── layout/                  # TopAppBar, FilterBar, Footer
│   │   │   ├── listings/                # BiddingBanner, ListingCard, ListingList
│   │   │   ├── map/                     # Komponen Peta Interaktif LeafletMap
│   │   │   └── modals/                  # AuthModal, DealModal (inDrive), ReviewModal (Multi-Kriteria)
│   │   ├── context/                     # AuthContext (State Management JWT & RBAC)
│   │   ├── services/                    # API Client Helper (fetch ke backend)
│   │   └── types/                       # Definisi Tipe TypeScript
│   ├── package.json                     # Dependensi Frontend & Script E2E Playwright
│   └── tailwind.config.ts               # Konfigurasi Tema & Warna
│
├── login_template/                      # Template Desain Login & Register
│   ├── DESIGN.md                        # Panduan Desain Sistem, Palet Warna & Tipografi
│   ├── code.html                        # Mockup Acuan Layout Split 2 Kolom Login/Register
│   └── screen.png                       # Tangkapan Layar Prototipe
│
├── mockup/
│   └── code.html                        # Prototipe & Acuan Standar Visual HarvestIn
│
├── SPECIFICATION.md                     # Dokumen Spesifikasi Teknis Lengkap
├── STANDARD_CODE.md                     # Standar Koding, Keamanan & Best Practices
└── package.json                         # Konfigurasi Monorepo Workspace & Script Orkestrasi
```

---

## 🔑 Akun Uji Coba Demo (Demo Credentials)

Untuk pengujian cepat baik manual maupun otomatis:

| Peran (Role) | Alamat Email | Kata Sandi | Deskripsi |
| :--- | :--- | :--- | :--- |
| **UMKM Kuliner** | `busiti@warung.id` | `HarvestIn2026!` | Profil Warung Bu Siti, Bandung Kulon |
| **Petani Pemasok** | `pakasepridwan@petani.id` | `HarvestIn2026!` | Kebun Cabai Rawit Cibodas Mandiri |

---

## 📡 Daftar Endpoint API Utama

Base URL: `http://localhost:5000/api/v1`

### 1. Autentikasi Pengguna & RBAC
- `POST /auth/register` — Mendaftarkan pengguna baru dengan peran `umkm` atau `farmer` (termasuk pembuatan profil otomatis).
- `POST /auth/login` — Autentikasi email dan kata sandi, mengembalikan token JWT bertanda tangan.
- `GET /auth/me` — Mengambil data profil pengguna yang sedang login (*Bearer Token*).
- `GET /umkm/current` — Mengambil profil aktif UMKM untuk titik acuan peta geospasial.

### 2. Peta & Pencarian Petani Terdekat
- `GET /farmers/nearby?lat=-6.9175&lng=107.5750&radius_km=20` — Mengambil petani dalam radius (km) berurutan dari yang terdekat.
- `GET /farmers/nearby?season_type=seasonal` — Filter panen musiman (*pre-order*).
- `GET /farmers/nearby?category=rempah` — Filter kategori komoditas.
- `GET /farmers/:id` — Detail profil dan komoditas petani tertentu.

### 3. Alur Tawar-Menawar Dua Arah (inDrive Bidding)
- `POST /orders/bid` — UMKM mengajukan kuantitas dan harga penawaran awal.
- `POST /orders/:id/counter` — Petani mengajukan harga tawar balik (*counter-offer*).
- `POST /orders/:id/accept-deal` — Mengunci kesepakatan akhir (*Deal Locked*) dan menerbitkan nota transaksi.
- `GET /orders/:id` — Mengambil status dan rincian kesepakatan pesanan.

### 4. Ulasan Terverifikasi & Reputasi
- `GET /reviews/farmer/:farmerId` — Mengambil daftar ulasan riil dengan rincian 3 kriteria skor.
- `POST /reviews` — Menambahkan ulasan terverifikasi baru (*multipart/form-data* dengan unggah foto ke MinIO).
- `PATCH /reviews/:id/reply` — Petani memberikan tanggapan resmi atas ulasan pembeli.

---

## ❓ Tanya Jawab & Pemecahan Masalah (Troubleshooting)

**1. Muncul pesan `Database connection failed` saat menjalankan `npm run db:migrate`?**
- Pastikan layanan PostgreSQL sudah berjalan di komputer Anda.
- Periksa kembali nama basis data (`harvestin_db`), username, dan password pada file `backend/.env`.

**2. Muncul pesan peringatan MinIO tidak terhubung?**
- Pastikan container atau aplikasi MinIO sudah aktif di port `9000`.
- Periksa kredensial `MINIO_ACCESS_KEY` dan `MINIO_SECRET_KEY` di `backend/.env`. Jika MinIO belum aktif, sistem memiliki mekanisme *fallback* aman agar aplikasi tetap dapat diuji.

**3. Error `Remove-Item : A parameter cannot be found that matches parameter name 'rf'` di PowerShell Windows?**
- Perintah Linux `rm -rf <nama_folder>` berbeda di PowerShell Windows. Gunakan perintah PowerShell:
  ```powershell
  Remove-Item -Recurse -Force <nama_folder>
  ```

**4. Mengapa backend hanya menggunakan unit test tanpa Playwright?**
- Sesuai prinsip *separation of concerns* arsitektur pengujian modern, backend API berfokus pada pengujian unit yang cepat, terisolasi, dan deterministik menggunakan Node.js native test runner. Seluruh pengujian berbasis peramban (browser UI, rendering peta spasial, dan demonstrasi interaktif) ditempatkan secara terpusat pada modul frontend (`frontend/e2e/`).

---

<div align="center">
  <sub>© 2026 HarvestIn Indonesia • Dibangun untuk memberdayakan Petani Lokal & Pelaku UMKM Se-Indonesia.</sub>
</div>
