# SPESIFIKASI TEKNIS & RENCANA IMPLEMENTASI: HARVESTIN
*Platform B2B Agrikultur Penghubung Petani Lokal (First Supplier) & Pelaku UMKM Se-Indonesia*

---

## 1. Ringkasan Eksekutif & Value Proposition

### 1.1 Latar Belakang
Rantai pasok komoditas pertanian di Indonesia umumnya melewati 3–5 rantai perantara (tengkulak, pengepul, distributor pasar induk, tengkulak eceran). Dampaknya:
- **Petani:** Menerima harga jual rendah, tidak memiliki kepastian pembeli tetap, dan ketergantungan pada tengkulak lokal.
- **UMKM (Warung Makan, Toko Kelontong, Usaha Katering, Kafe F&B):** Menanggung harga bahan baku yang tinggi dan berfluktuasi, serta kualitas kesegaran bahan pangan yang sudah menurun.

### 1.2 Solusi Platform HarvestIn
**HarvestIn** adalah platform digital B2B berbasis lokasi (*location-based service*) yang menghubungkan langsung petani lokal sebagai pemasok tangan pertama dengan pelaku UMKM di seluruh Indonesia.

**Pilar Utama:**
1. **Peta Geospasial Pencarian Terdekat (Proximity Map):** Memungkinkan UMKM menyaring petani terdekat dari titik koordinat usahanya guna menekan biaya logistik dan mendapatkan komoditas yang baru dipanen (*fresh from farm*).
2. **Kategorisasi Panen Musiman vs Reguler:**
   - *Panen Reguler:* Tersedia terus-menerus sepanjang tahun (sayuran hijau, cabai hidroponik, telur, palawija tertentu).
   - *Panen Musiman:* Bergantung pada iklim/musim (buah musiman seperti mangga, durian, cengkeh, dll.), dilengkapi fitur kalender proyeksi panen dan *pre-order*.
3. **Sistem Review & Verifikasi Terbuka:** UMKM dapat memberikan ulasan dan rating multi-kriteria (kesegaran, akurasi grade, ketepatan jadwal) disertai bukti foto asli dari bahan baku yang diterima.

---

## 2. Arsitektur Teknologi (Tech Stack)

Arsitektur dirancang ramping, modular, dan teruji menggunakan ekosistem Node.js:

```mermaid
flowchart TB
    subgraph ClientApp["Aplikasi Klien (Frontend)"]
        WebClient["Web Application (Responsive UI + Leaflet.js Map)"]
    end

    subgraph BackendApp["Backend Server (Express.js - JavaScript Murni)"]
        Router["Express Router & Controllers"]
        AuthMiddleware["JWT Auth Middleware & Role Guard"]
        UploadMiddleware["Multer Middleware (Memory Storage)"]
        SequelizeLayer["Sequelize ORM Models & Spatial Queries"]
        MinioService["MinIO Storage Client Helper"]
        NotifService["WhatsApp Service (Fonnte/Wablas)"]
    end

    subgraph StorageLayer["Data & Media Storage"]
        PostgresDB[("PostgreSQL + PostGIS Extension")]
        MinioServer[("MinIO Object Storage (Buckets: harvestin-media)")]
    end

    subgraph ExternalLayer["External Services"]
        WAGateway["WhatsApp Gateway API (Notifikasi Tawaran & Status Deal)"]
    end

    WebClient -- "REST API (JSON)" --> Router
    Router --> AuthMiddleware
    Router --> UploadMiddleware
    UploadMiddleware -- "Stream File Buffer" --> MinioService
    MinioService --->|S3 SDK / MinIO Client| MinioServer
    Router --> SequelizeLayer
    SequelizeLayer -- "SQL & ST_Distance Spatial Queries" --> PostgresDB
    Router --> NotifService
    NotifService --->|Send Message API| WAGateway
```

### Rincian Komponen Teknologi:
| Layer | Teknologi | Peran & Alasan |
| :--- | :--- | :--- |
| **Backend** | **Express.js (Node.js - JavaScript Murni)** | Ringan, cepat, fleksibel, mudah dirawat tanpa kompleksitas kompilasi TypeScript, performa tinggi untuk I/O dan routing RESTful API. |
| **ORM** | **Sequelize ORM** (`sequelize`, `pg`, `pg-hstore`) | ORM standar industri Node.js, mendukung migrasi data, relasi kompleks antar entitas, dan tipe data spasial (`DataTypes.GEOMETRY('POINT', 4326)`). |
| **Database** | **PostgreSQL (didukung PostGIS)** | Database relasional tangguh untuk integritas transaksi pemesanan bahan baku dan kueri geospasial radius terdekat (`ST_DWithin`, `ST_Distance`). |
| **Penanganan Berkas** | **Express Multer** | Middleware *multipart/form-data* berbasis `memoryStorage` dengan filter tipe MIME ketat dan limit 5 MB untuk mencegah penumpukan file sementara di disk server. |
| **Penyimpanan Media** | **MinIO Object Storage** | Penyimpanan objek mandiri kompatibel AWS S3 API untuk menyimpan galeri foto panen komoditas, foto lahan kebun, avatar, dan foto bukti ulasan UMKM secara privat dan aman. |
| **Frontend & Peta** | **Modern Web (Next.js + Leaflet.js with TypeScript)** | UI responsif ramah mobile/desktop, peta interaktif geospasial berbasis OpenStreetMap tanpa biaya kuota awal API, ringan diakses di pedesaan, serta ramah SEO. Mengikuti prototipe visual pada [mockup/code.html](file:///c:/ARIQ/CODING/batch46/HarvestIn/mockup/code.html). |
| **Notifikasi Lapangan** | **WhatsApp Gateway (Fonnte / Wablas API)** | Mengirim notifikasi penawaran harga masuk, tawar balik (*counter-offer*), dan status panen langsung ke WhatsApp petani & UMKM. |
| **Kesepakatan Transaksi** | **Sistem Tawar-Menawar Dua Arah (inDrive-Style Bidding & Deal Agreement)** | Memfasilitasi negosiasi harga dinamis secara langsung antara UMKM dan Petani (penawaran kuantitas grosir, counter-offer harga, kesepakatan deal terkunci, pembayaran langsung/COD saat serah terima tanpa potongan fee payment gateway). |

---

## 3. Spesifikasi Fungsional Fitur Utama

### 3.1 Peta Interaktif & Pencarian Radius Terdekat
1. **Deteksi & Penentuan Titik Koordinat:**
   - Deteksi GPS otomatis pada browser UMKM atau input titik koordinat manual melalui pin drop di peta.
2. **Filter Pencarian Radius Dinamis:**
   - Slider filter jarak: `< 5 km`, `< 15 km`, `< 30 km`, `< 50 km`, hingga cakupan Kabupaten/Provinsi.
3. **Marker & Cluster Peta:**
   - Pin Hijau: Petani dengan komoditas panen siap kirim (*ready stock*).
   - Pin Oranye: Petani dengan estimasi panen musiman (*pre-order*).
   - Popup Card: Nama Petani/Kelompok Tani, komoditas unggulan, jarak (km), rata-rata rating, dan tombol cepat "Lihat Kebun / Kontak Langsung".

### 3.2 Kategorisasi Komoditas & Manajemen Siklus Panen
1. **Kategori Hasil Panen:**
   - Sayur Daun & Batang (Bayam, Kangkung, Sawi, Kubis, Selada).
   - Bumbu, Umbi & Rempah (Cabai Merah, Cabai Rawit, Bawang Merah, Jahe, Kunyit).
   - Padi & Palawija (Beras Organik, Jagung, Kedelai, Ubi Kayu).
   - Buah-buahan Segar (Pisang, Pepaya, Nanas, Mangga, Jeruk).
2. **Pembedaan Sifat Panen:**
   - **Panen Reguler:** Pasokan harian/mingguan stabil untuk kebutuhan rutin warung dan katering.
   - **Panen Musiman (Seasonal):** Dilengkapi kolom proyeksi perkiraan tanggal panen raya (`estimated_harvest_date`) dan estimasi total tonase.
3. **Status Panen:** `ready_stock`, `pre_order`, `out_of_stock`.

### 3.3 Sistem Review & Rating Reputasi Petani
1. **Aturan Ulasan Terverifikasi:**
   - Ulasan hanya dapat diberikan oleh UMKM yang telah memesan dan menyelesaikan transaksi dengan petani tersebut.
2. **Kriteria Penilaian (Skala 1 - 5):**
   - Skor Kesegaran Produk (*Freshness Score*).
   - Skor Kesesuaian Grade (*Grade Accuracy* - Grade A, B, atau Standar).
   - Skor Ketepatan Waktu & Komunikasi.
3. **Bukti Foto Ulasan:**
   - Unggah foto kondisi bahan baku saat sampai di lokasi UMKM (disimpan di MinIO).
4. **Respon Petani:**
   - Petani dapat memberikan tanggapan resmi pada ulasan UMKM untuk menjaga transparansi reputasi.

### 3.4 Sistem Kesepakatan Harga & Negosiasi Dua Arah (Model inDrive)

Dalam perdagangan hasil bumi di Indonesia, harga komoditas sangat fluktuatif setiap harinya dipengaruhi oleh cuaca, volume panen raya, dan biaya transportasi. Model belanja keranjang tetap (*fixed-price checkout*) kurang sesuai dengan realitas di lapangan. Oleh karena itu, platform mengadopsi **mekanisme tawar-menawar dinamis dua arah ala inDrive**:

```mermaid
stateDiagram-v2
    [*] --> PenawaranAwal: UMKM Mengajukan Tawaran (Qty & Harga Target)
    PenawaranAwal --> Ditolak: Petani Menolak Tawaran
    Ditolak --> [*]
    
    PenawaranAwal --> TawarBalik: Petani Ajukan Counter-Offer (Harga Tengah)
    TawarBalik --> PenawaranAwal: UMKM Negosiasi Ulang
    TawarBalik --> Ditolak: UMKM Membatalkan
    
    PenawaranAwal --> KesepakatanTerkunci: Petani Menerima Langsung (Deal Agreed)
    TawarBalik --> KesepakatanTerkunci: UMKM Menerima Counter-Offer (Deal Agreed)
    
    KesepakatanTerkunci --> SerahTerimaPanen: Petani Menyiapkan Panen / Siap Ambil
    SerahTerimaPanen --> SelesaiDanReview: Pelunasan Langsung (COD/Transfer) & UMKM Beri Ulasan
    SelesaiDanReview --> [*]
```

#### Alur Negosiasi & Kesepakatan:
1. **Harga Patokan Awal (*Baseline Reference Price*):**
   - Petani memajang komoditas dengan harga acuan per unit (contoh: Cabai Rawit Rp 35.000 / kg, min. beli 20 kg).
2. **Pengajuan Tawaran oleh UMKM (*Make an Offer / Bid*):**
   - UMKM memasukkan volume kebutuhan (misal: 100 kg), opsi pengiriman (ambil ke kebun vs diantar), serta harga penawaran yang diinginkan (misal: Rp 31.000 / kg).
   - Tawaran ini masuk ke dashboard Petani dan memicu notifikasi cepat via WhatsApp.
3. **Respon Petani (*Accept, Reject, or Counter-Offer*):**
   - **Terima Langsung:** Petani setuju dengan harga penawaran UMKM $\rightarrow$ Kesepakatan terkunci (*Deal Agreed*).
   - **Tolak:** Penawaran dianggap terlalu rendah dan tidak menguntungkan $\rightarrow$ Negosiasi ditutup.
   - **Tawar Balik (*Counter-Offer*):** Petani menawarkan harga titik temu (misal: "Untuk 100 kg bisa di harga Rp 32.500 / kg").
4. **Penguncian Kesepakatan (*Deal Locked*):**
   - Ketika salah satu pihak menerima angka penawaran terakhir, sistem mengunci pesanan (*Order Locked*), menerbitkan Ringkasan Kesepakatan (Nota Digital kesepakatan harga per unit, total biaya, dan tanggal serah terima).
5. **Penyelesaian Transaksi Langsung (*Direct Settlement*):**
   - **Tanpa Payment Gateway:** Tidak ada potongan biaya admin dari pihak ketiga (*zero platform fee* pada pembayaran).
   - Pembayaran dilakukan langsung saat serah terima:
     - **Cash on Delivery (COD):** Saat UMKM menjemput hasil panen ke kebun atau saat kurir mengantarkan barang.
     - **Transfer Bank Langsung:** Ditransfer ke rekening petani setelah pengecekan fisik timbangan dan kualitas kesegaran panen.
6. **Penyelesaian & Pembukaan Ulasan:**
   - Setelah pelunasan diselesaikan dan barang diterima, pesanan berstatus `completed`.
   - Tombol **Beri Ulasan Petani** otomatis aktif untuk UMKM.

### 3.5 Spesifikasi Tampilan & Antarmuka UI/UX (Berdasarkan Mockup `mockup/code.html`)

Seluruh rancangan antarmuka pengguna (*frontend*) wajib mengimplementasikan struktur visual, tata letak, komponen interaktif, data seed, dan palet warna yang telah terbukti pada prototipe [mockup/code.html](file:///c:/ARIQ/CODING/batch46/HarvestIn/mockup/code.html):

#### 1. Desain Sistem & Tipografi (Design System)
- **Tipografi:** Menggunakan Google Font **`Nunito Sans`** (weights: 300 s.d. 900) dengan keterbacaan tinggi di berbagai resolusi layar gawai (`font-family: 'Nunito Sans', sans-serif`).
- **Palet Warna Utama & Token Styling:**
  - *Canvas Background:* `#f7f9ff` (Soft Blue-Gray Tint bersih).
  - *Primary Accent (Emerald):* `bg-emerald-700` (`#047857`) / `text-emerald-800` (`#065f46`) untuk aksi utama, tombol tawar, dan penanda panen *Ready Stock*.
  - *Seasonal & Rating Accent (Amber):* `bg-amber-500` / `bg-amber-600` untuk penanda *Panen Musiman (Pre-Order)*, tanggal proyeksi panen raya, dan bintang ulasan.
  - *Neutral Dark (Slate):* `text-slate-900` / `text-slate-800` untuk heading dan ikon UMKM (`#0f172a`).
  - *Border & Divider:* `border-slate-200` dengan bayangan lembut (*box-shadow: shadow-sm / shadow-xs*).
  - *Custom Scrollbar:* Lebar 6px dengan thumb `#cbd5e1` membulat penuh (`rounded-full`).

#### 2. Matriks Pemetaan Struktur Komponen (Mockup `code.html` ke Next.js Components)

| Baris di `code.html` | Elemen / Container ID | Komponen Next.js Target | Deskripsi & Interaktivitas |
| :--- | :--- | :--- | :--- |
| **48 – 100** | `<header>` | `components/layout/TopAppBar.tsx` | Logo 🌾 HarvestIn (`#047857`), badge `📍 B2B First Supplier`, info titik usaha GPS UMKM (`#current-location-text`) dengan tombol `Ubah`, lonceng penawaran aktif dengan *amber pulse badge*, serta avatar profil UMKM (`WS - Warung Bu Siti`). |
| **101 – 154** | `<div class="bg-white border-b...">` | `components/layout/FilterBar.tsx` | Slider radius jarak interaktif (`#radius-slider`, min 5, max 50, step 5, badge `< 20 km`), tabs siklus panen (`#tab-all`, `#tab-regular`, `#tab-seasonal` dengan dot oranye), dropdown filter kategori (`#category-filter`), dan tombol `Reset`. |
| **160 – 197** | `<section class="lg:col-span-7...">` | `components/map/LeafletMap.tsx` | Peta Leaflet (OpenStreetMap) tinggi 640px dengan header judul, badge `PostGIS Spatial Query`, legenda status (Ready vs Musiman), container `#map`, dan bar keterangan bawah dengan hitungan dinamis kebun tani (`#found-count`). |
| **202 – 217** | `<div class="bg-gradient-to-r...">` | `components/listings/BiddingBanner.tsx` | Banner promosi mekanisme inDrive edukatif hijau gelap (`from-emerald-800 to-emerald-950`) berlabel *0% Biaya Admin Platform - Negosiasi Langsung Petani & UMKM*. |
| **219 – 413** | `<div id="listing-container">` | `components/listings/ListingList.tsx` & `ListingCard.tsx` | Container scrollable kartu listing komoditas (Cabai Rawit, Bawang Merah, Mangga Gedong Gincu, Sawi Pakcoy). Masing-masing memuat badge jarak, harga patokan, kapasitas, ulasan bintang, tombol `Lihat Review`, dan tombol CTA `Tawar Harga →` / `Pre-Order Panen →`. |
| **419 – 529** | `<div id="modal-deal">` | `components/modals/DealModal.tsx` | Modal tawar-menawar dua arah ala inDrive (`z-[2000]`). Memuat info harga acuan, form volume (kg), target harga penawaran, pilihan serah terima, kalkulasi total realtime, simulasi respon *counter-offer* petani (`#counter-offer-box`), tombol `Tolak`, `Sepakati (Deal Locked)`, dan `Kirim Penawaran ke WhatsApp Petani`. |
| **532 – 646** | `<div id="modal-review">` | `components/modals/ReviewModal.tsx` | Modal ulasan terverifikasi multi-kriteria (`z-[2000]`). Memuat skor agregat 4.9/5.0, badge `✓ 100% Pembeli Riil`, 3 progress bar kriteria (Kesegaran 98%, Akurasi Grade 96%, Ketepatan Waktu 100%), kartu ulasan otentik pesanan dengan foto bukti timbangan MinIO, dan tanggapan petani. |
| **648 – 661** | `<footer>` | `components/layout/Footer.tsx` | Footer legal & status prototipe (*© 2026 HarvestIn Indonesia • Arsitektur Node.js Express, PostGIS & MinIO S3*). |

#### 3. Rincian Desain & Logika Komponen Sisi Klien (Client-Side Logic)

##### A. Header & Top App Bar (`TopAppBar.tsx`)
- Logo brand: Icon 🌾 dalam kontainer rounded-xl hijau gelap (`bg-emerald-700`) berpadu tulisan *Harvest* hijau tua dan *In* hijau terang.
- Badge identitas model bisnis: `📍 B2B First Supplier`.
- Titik koordinat GPS acuan UMKM aktif: Nama warung & kelurahan (*Warung Bu Siti - Bandung Kulon*), dengan tombol aksi pembaruan GPS.
- Tombol Tawaran Aktif: Memiliki penanda visual lonceng dengan *ping animation* oranye (`animate-ping`) yang memicu pembukaan instan modal tawar-menawar komoditas aktif.

##### B. Subheader Filter & Control Bar (`FilterBar.tsx`)
- **Slider Radius Spasial Dinamis:**
  - Jangkauan: `5 km` hingga `50 km` dengan kelipatan step `5 km`. Nilai default: `20 km`.
  - Mengubah tampilan teks badge `< X km` dan langsung memicu pembaruan lingkaran spasial `L.circle` pada peta.
- **Tabs Siklus Panen:**
  - `Semua Panen` (default aktif).
  - `Panen Reguler (Harian)`.
  - `Musiman (Pre-Order)` dilengkapi indikator visual titik amber (`bg-amber-500`).
- **Filter Dropdown Kategori Hasil Bumi:**
  - `all`: Semua Kategori Hasil Bumi
  - `rempah`: Cabai, Bawang & Rempah
  - `sayur`: Sayuran Daun & Hortikultura
  - `buah`: Buah-buahan Segar
  - `palawija`: Padi & Palawija
- **Tombol Reset:** Mengembalikan seluruh parameter filter ke kondisi *default* (radius 20 km, semua panen, semua kategori).

##### C. Peta Geospasial Proximity (`LeafletMap.tsx`)
- Menggunakan pustaka **Leaflet.js** (berbasis koordinat WGS84 EPSG:4326) yang diimpor secara dinamis (`next/dynamic` dengan `{ ssr: false }`).
- Pusat tampilan peta (*initial map center*): Koordinat Bandung Raya `[-6.8242, 107.6180]` dengan zoom level 11.
- **Marker Titik UMKM (Warung Bu Siti):**
  - Koordinat: `[-6.9175, 107.5750]`.
  - Ikon khusus (`L.divIcon`): Lingkaran gelap kontras (`#0f172a`), border putih 3px, bayangan, dan emoji toko 🏪.
- **Visualisasi Radius Dinamis (`L.circle`):**
  - Titik pusat lingkaran mengikuti koordinat UMKM.
  - Warna garis dan isian: Hijau emerald (`#2e7d32`), transparansi isian halus (`fillOpacity: 0.08`).
  - Radius membesar/mengecil seketika mengikuti pergeseran slider.
- **Marker Petani Tangan Pertama (`L.divIcon`):**
  - *Ready Stock (Panen Reguler):* Lingkaran hijau emerald (`#2e7d32`) dengan emoji daun 🌿.
  - *Pre-Order (Panen Musiman):* Lingkaran oranye amber (`#f59e0b`) dengan emoji kalender 🗓️.
  - *Popup Interaktif:* Menampilkan badge status, jarak (km), nama petani & kelompok tani, komoditas & harga patokan per kg, serta tombol aksi *"Tawar Harga Langsung"*.

##### D. Panel Daftar Komoditas & Bidding (`ListingList.tsx` & `ListingCard.tsx`)
- Mengisi 5 kolom pada layar desktop dengan container scrollable vertikal (`h-[640px]`).
- **Banner Edukasi Transaksi Langsung:**
  - Latar gradasi hijau hutan gelap (`from-emerald-800 to-emerald-950`).
  - Menegaskan prinsip: *0% Biaya Admin Platform*, *Negosiasi Bebas Biaya Gateway*, dan serah terima panen transparan.
- **Kartu Komoditas Reguler:**
  - Border lembut abu-abu (`border-slate-200`), hover border hijau (`hover:border-emerald-500`).
  - Menampilkan emoji ikon komoditas, nama komoditas, nama petani & nama kelompok tani.
  - Badge status: Jarak (km) & kesiapan petik (*Ready Stock* / *Siap Petik*).
  - Grid dua kolom: Harga Patokan per kg vs Kapasitas Tersedia (beserta minimal order pembelian).
  - Rating bintang kepuasan UMKM & jumlah ulasan terverifikasi.
  - Tombol aksi: `Lihat Review` (membuka ulasan) & `Tawar Harga →` (membuka modal negosiasi).
- **Kartu Komoditas Musiman:**
  - Aksen visual khusus: Border kuning amber halus (`border-amber-200`), latar oranye lembut transparan (`bg-amber-50/20`).
  - Badge jadwal proyeksi panen raya: contoh `🗓️ Panen Raya Nov 2026`.
  - Perkiraan harga panen & proyeksi kuota tonase panen (*Pre-Order*).
  - Tombol CTA: `Pre-Order Panen →`.

##### E. Modal Sistem Tawar-Menawar Dua Arah inDrive (`DealModal.tsx`)
- Container modal mengambang dengan latar *backdrop blur* gelap (`bg-slate-900/60 z-[2000]`).
- Header modal menampilkan nama komoditas, nama petani penyuplai, dan harga patokan acuan.
- **Formulir Interaktif:**
  - Input Volume Kebutuhan (kg/unit).
  - Input Target Harga Penawaran (Rp per kg).
  - Nilai awal harga tawaran dihitung otomatis dengan formula rekomendasi diskon wajar: `Math.round(basePrice * 0.91 / 500) * 500` (8% s.d. 10% di bawah harga acuan petani dibulatkan ke kelipatan 500 terdekat).
  - Rekomendasi rentang harga tawar wajar ditampilkan tepat di bawah input.
  - Pilihan metode serah terima & pelunasan langsung:
    1. *Ambil Sendiri ke Kebun (COD Tunai saat Timbang)*
    2. *Antar oleh Petani / Armada Lokal (+ Estimasi Ongkir)*
    3. *Transfer Bank Langsung setelah Cek Kesegaran*
  - Kotak ringkasan total kalkulasi realtime: Kuantitas × Harga Tawar = Total Nilai Transaksi (*Tanpa potongan fee admin platform*).
- **Simulasi Respon Counter-Offer Petani (`#counter-offer-box`):**
  - Kotak interaktif amber bertanda kilat ⚡ (*Respon Cepat Petani*).
  - Menampilkan pesan tawar balik petani dengan harga tengah pas (contoh: *"Untuk 50 kg cabai super petik fajar, harga tengah pasnya di Rp 33.000/kg ya Bu Siti."*).
  - Pilihan respon UMKM: Tombol **Tolak** (membatalkan negosiasi) atau Tombol **Sepakati Rp X (Deal Locked)** (mengunci harga kesepakatan dan menerbitkan nota digital transaksi).
- Aksi submit: *"Kirim Penawaran ke WhatsApp Petani"*.

##### F. Modal Ulasan & Verifikasi Multi-Kriteria (`ReviewModal.tsx`)
- Menampilkan nama petani, nama kelompok tani, skor rating agregat (contoh: `4.9 / 5.0`), total transaksi sukses, serta lencana keaslian `✓ 100% Pembeli Riil`.
- **Progress Bar Tiga Kriteria Penilaian:**
  1. *Kesegaran Produk (Freshness Score):* 4.9 / 5 (bar hijau 98%).
  2. *Akurasi Grade Sortir (Grade A/B):* 4.8 / 5 (bar hijau 96%).
  3. *Ketepatan Waktu & Komunikasi WhatsApp:* 5.0 / 5 (bar hijau 100%).
- **Daftar Ulasan Terverifikasi:**
  - Menampilkan nama UMKM pembeli riil, nomor pesanan order unik (contoh: `#HB-2026-081 • 40 kg Cabai Merah`), rating 5 bintang, dan testimoni ulasan.
  - Galeri thumbnail bukti foto fisik hasil panen yang tersimpan di MinIO (contoh: *📸 Bukti Kesegaran*, *📸 Foto Timbangan Digital*).
  - Kotak tanggapan resmi dari pihak petani (*Farmer Official Reply*) untuk menjaga reputasi dan hubungan kemitraan jangka panjang.

#### 4. Spesifikasi Data Acuan Mockup & Initial Seeder (Bandung Raya & West Java Hub)

Seluruh data awal pada pengujian dan *seeder database* diselaraskan secara presisi dengan data yang terdapat di dalam [mockup/code.html](file:///c:/ARIQ/CODING/batch46/HarvestIn/mockup/code.html):

| Entitas | Nama / Komoditas | Lokasi & Koordinat | Sifat Panen | Status | Harga Acuan | Stok / Kuota | Rating |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UMKM Acuan** | **Warung Bu Siti** | Bandung Kulon<br>`lat: -6.9175, lng: 107.5750` | - | Pembeli Aktif | - | - | - |
| **Petani 1** | **Pak Asep Ridwan**<br>(Kelompok Tani Cibodas Mandiri) | Cibodas, Lembang<br>`lat: -6.8150, lng: 107.6719` | Reguler (Harian) | Ready Stock<br>(12 km) | Rp 35.000 / kg | 180 kg<br>(Min. 15 kg) | ★ 4.9<br>(42 Ulasan) |
| **Petani 2** | **Ibu Warsini**<br>(Tani Makmur Lembang) | Lembang<br>`lat: -6.8040, lng: 107.6200` | Reguler (Harian) | Ready Stock<br>(18 km) | Rp 28.000 / kg | 400 kg<br>(Min. 25 kg) | ★ 4.8<br>(28 Ulasan) |
| **Petani 3** | **Pak Dadang**<br>(Kebun Ciwidey Agro) | Ciwidey<br>`lat: -7.0850, lng: 107.4500` | Musiman (Pre-Order) | Pre-Order Nov 2026<br>(24 km) | Rp 22.000 / kg | 1.200 kg<br>(Pre-Order) | ★ 4.9<br>(19 Ulasan) |
| **Petani 4** | **Kang Yayan**<br>(Hidroponik Cisarua) | Cisarua<br>`lat: -6.7900, lng: 107.5600` | Reguler (Harian) | Panen Harian<br>(8 km) | Rp 12.000 / kg | 90 kg<br>(Min. 5 kg) | ★ 4.7<br>(34 Ulasan) |

- **4 Kategori Pokok Komoditas:**
  1. `rempah`: Cabai, Bawang & Rempah (Ikon 🌶️ / 🧅).
  2. `sayur`: Sayuran Daun & Hortikultura (Ikon 🥬).
  3. `buah`: Buah-buahan Segar (Ikon 🥭).
  4. `palawija`: Padi & Palawija (Ikon 🌾).
- **Data Ulasan Pembeli Riil:**
  - Pembeli: Warung Katering Bu Endang.
  - Pesanan: Order `#HB-2026-081` (40 kg Cabai Merah).
  - Testimoni: *"Cabai segar sekali baru dipetik pagi hari, tidak ada yang busuk atau layu. Ditimbang digital bareng di kebun sangat transparan. Mantap Pak Asep!"*
  - Bukti Media (MinIO): Foto bukti kesegaran & foto timbangan digital.
  - Tanggapan Petani: *"Terima kasih Bu Endang, langganan terus ya untuk kateringnya!"*

---

## 4. Alur Manajemen Media: Express.js, Multer & MinIO

Pengelolaan berkas multimedia (foto profil kebun, foto panen/komoditas, dan foto ulasan kualitas panen) dirancang menggunakan integrasi **Express.js Multer** sebagai pintu gerbang *multipart/form-data* dan **MinIO Object Storage** sebagai tempat penyimpanan data berkas.

### 4.1 Prinsip Kerja & Strategi Penyimpanan
1. **Memory Storage Engine (`multer.memoryStorage()`):**
   - Berkas yang diunggah oleh klien tidak disimpan ke dalam *hard disk / filesystem* lokal server Express. Hal ini mencegah penumpukan berkas sampah sementara (*temporary files*) dan kebocoran ruang disk.
   - Berkas ditampung di dalam memori RAM server sebagai `Buffer` (`req.file.buffer` atau `req.files[i].buffer`), yang langsung di-stream ke MinIO.
2. **Validasi & Keamanan di Lapisan Multer:**
   - **Filter Format Berkas (MIME Type):** Hanya mengizinkan `image/jpeg`, `image/png`, dan `image/webp`. Berkas selain tipe tersebut langsung ditolak sebelum diproses lebih jauh.
   - **Limit Ukuran Berkas:** Dibatasi maksimal **5 MB** per berkas untuk menghindari beban memori berlebih dan menghemat kuota internet pengguna di pedesaan.
   - **Limit Jumlah Berkas:** Maksimal 1 berkas untuk avatar/cover kebun, dan maksimal 5 berkas untuk galeri foto panen atau bukti ulasan UMKM.
3. **Penyimpanan Terisolasi di MinIO:**
   - Berkas diberi nama unik menggunakan kombinasi prefix folder, timestamp, dan UUID acak (`${prefix}/${Date.now()}-${uuidv4()}.${extension}`).
   - URL akses publik atau presigned URL disimpan ke dalam basis data PostgreSQL melalui model Sequelize.

### 4.2 Diagram Alur Unggah Media (Express Multer + MinIO Pipeline)

```mermaid
sequenceDiagram
    autonumber
    actor Client as Petani / UMKM (Frontend)
    participant Route as Express Router
    participant Multer as Multer Middleware
    participant Ctrl as Express Controller
    participant Minio as MinIO Service Client
    participant S3 as MinIO Server (harvestin-media)
    participant DB as PostgreSQL (Sequelize)

    Client->>Route: POST /api/v1/harvests (multipart/form-data + Files)
    Route->>Multer: upload.array('photos', 5)
    alt Berkas Tidak Valid / Melebihi 5MB
        Multer-->>Client: 400 Bad Request (MulterError / Format Ditolak)
    else Berkas Valid
        Multer->>Multer: Simpan ke RAM sementara (req.files.buffer)
        Multer->>Ctrl: Teruskan Request (req.body + req.files)
        Ctrl->>Minio: storageService.uploadBuffer(file.buffer, 'commodities', file.mimetype)
        Minio->>S3: minioClient.putObject(bucket, objectName, buffer, meta)
        S3-->>Minio: Upload Sukses (Object Path / URL)
        Minio-->>Ctrl: Array URL Media MinIO
        Ctrl->>DB: HarvestListing.create({ ..., photos: [urls] })
        DB-->>Ctrl: Record Tersimpan
        Ctrl-->>Client: 201 Created (Data Panen + Media URL)
    end
```

### 4.3 Struktur Bucket & Kebijakan Akses MinIO
- **Nama Bucket:** `harvestin-media`
- **Direktori/Prefix Penataan:**
  - `farms/` : Foto lahan, kebun, dan sertifikat petani.
  - `commodities/` : Foto komoditas dan hasil panen harian/musiman.
  - `reviews/` : Foto kondisi bahan pangan saat diterima oleh UMKM.
  - `avatars/` : Foto profil pengguna.

### 4.4 Implementasi Kode Middleware Multer (`src/middlewares/upload.js`)

```javascript
const multer = require('multer');
const path = require('path');

// 1. Gunakan Memory Storage agar tidak menyampah di disk server
const storage = multer.memoryStorage();

// 2. Filter tipe MIME gambar
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Format berkas tidak didukung! Hanya diperbolehkan JPG, PNG, dan WEBP.'), false);
  }
};

// 3. Batasan ukuran (5 MB)
const limits = {
  fileSize: 5 * 1024 * 1024, // 5 Megabytes
};

// 4. Instance Multer untuk berbagai kebutuhan
const uploadSingle = multer({ storage, fileFilter, limits }).single('photo');
const uploadMultiple = multer({ storage, fileFilter, limits }).array('photos', 5);

module.exports = {
  uploadSingle,
  uploadMultiple,
};
```

### 4.5 Error Handling Khusus Multer (`src/middlewares/multerErrorHandler.js`)

Middleware ini memastikan jika berkas melebihi kuota 5MB atau field form tidak cocok, Express mengembalikan respons JSON yang rapi:

```javascript
const multer = require('multer');

function handleMulterError(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'Ukuran berkas terlalu besar! Maksimal ukuran adalah 5 MB.',
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: 'Jumlah berkas melebihi batas maksimal yang diizinkan (maks 5 foto).',
      });
    }
    return res.status(400).json({ success: false, error: `Kesalahan unggah berkas: ${err.message}` });
  } else if (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
  next();
}

module.exports = handleMulterError;
```

### 4.6 Helper Service MinIO (`src/services/storageService.js`)

```javascript
const crypto = require('crypto');
const path = require('path');
const { minioClient, BUCKET_NAME } = require('../config/minio');

/**
 * Mengunggah buffer memori dari Multer ke MinIO Bucket
 * @param {Buffer} buffer - Buffer file dari req.file.buffer
 * @param {string} originalName - Nama asli file
 * @param {string} folderPrefix - Prefix folder ('commodities', 'farms', 'reviews', 'avatars')
 * @param {string} mimeType - Tipe mime file
 * @returns {Promise<string>} URL akses berkas
 */
async function uploadToMinio(buffer, originalName, folderPrefix = 'general', mimeType = 'image/jpeg') {
  const extension = path.extname(originalName) || '.jpg';
  const uniqueName = `${folderPrefix}/${Date.now()}-${crypto.randomBytes(6).toString('hex')}${extension}`;

  const metaData = {
    'Content-Type': mimeType,
  };

  await minioClient.putObject(BUCKET_NAME, uniqueName, buffer, buffer.length, metaData);

  // Mengembalikan relative path atau full public URL
  const minioHost = process.env.MINIO_PUBLIC_URL || `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}`;
  return `${minioHost}/${BUCKET_NAME}/${uniqueName}`;
}

/**
 * Menghapus berkas dari MinIO jika data panen / foto ulasan dihapus
 * @param {string} objectPath - Path nama berkas di MinIO
 */
async function deleteFromMinio(objectPath) {
  await minioClient.removeObject(BUCKET_NAME, objectPath);
}

module.exports = {
  uploadToMinio,
  deleteFromMinio,
};
```

### 4.7 Contoh Penggunaan di Express Route & Controller

```javascript
// src/routes/harvestRoutes.js
const express = require('express');
const router = express.Router();
const harvestController = require('../controllers/harvestController');
const { uploadMultiple } = require('../middlewares/upload');
const handleMulterError = require('../middlewares/multerErrorHandler');
const authMiddleware = require('../middlewares/auth');

// Endpoint tambah panen baru dengan upload foto maksimal 5 file
router.post(
  '/',
  authMiddleware.verifyFarmer,
  uploadMultiple,
  handleMulterError,
  harvestController.createHarvestListing
);

module.exports = router;
```

```javascript
// src/controllers/harvestController.js
const { HarvestListing } = require('../models');
const { uploadToMinio } = require('../services/storageService');

async function createHarvestListing(req, res) {
  try {
    const { title, commodityName, seasonType, pricePerUnit, unit, availableQty, grade, estimatedHarvestDate } = req.body;
    const farmerId = req.user.farmerProfileId;

    // Unggah semua file buffer dari Multer ke MinIO secara paralel
    let photoUrls = [];
    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map((file) =>
        uploadToMinio(file.buffer, file.originalname, 'commodities', file.mimetype)
      );
      photoUrls = await Promise.all(uploadPromises);
    }

    const newListing = await HarvestListing.create({
      farmerId,
      title,
      commodityName,
      seasonType,
      pricePerUnit,
      unit,
      availableQty,
      grade,
      estimatedHarvestDate: seasonType === 'seasonal' ? estimatedHarvestDate : null,
      photos: photoUrls, // Array string URL MinIO disimpan langsung ke PostgreSQL
    });

    return res.status(201).json({
      success: true,
      message: 'Listing hasil panen berhasil dipublikasikan!',
      data: newListing,
    });
  } catch (error) {
    console.error('Error createHarvestListing:', error);
    return res.status(500).json({ success: false, error: 'Gagal membuat listing panen' });
  }
}

module.exports = { createHarvestListing };
```

---

## 5. Perancangan Model Basis Data (Sequelize ORM & PostGIS)

### 5.1 Skema Relasi Antar Tabel
```mermaid
erDiagram
    User ||--o{ FarmerProfile : "memiliki"
    User ||--o{ UmkmProfile : "memiliki"
    FarmerProfile ||--o{ HarvestListing : "menerbitkan"
    Category ||--o{ HarvestListing : "mengkategorikan"
    HarvestListing ||--o{ Order : "menjadi objek tawar"
    UmkmProfile ||--o{ Order : "mengajukan tawaran"
    FarmerProfile ||--o{ Order : "menanggapi tawaran"
    Order ||--o| Review : "menghasilkan"
    FarmerProfile ||--o{ Review : "menerima"
    UmkmProfile ||--o{ Review : "menulis"
```

### 5.2 Definisi Model Sequelize (JavaScript)

#### Model `User` (`src/models/User.js`)
```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    phoneNumber: {
      type: DataTypes.STRING(25),
      allowNull: false,
      unique: true,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: true,
      unique: true,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('petani', 'umkm', 'admin'),
      allowNull: false,
    },
    avatarUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  }, {
    tableName: 'users',
    timestamps: true,
  });
};
```

#### Model `FarmerProfile` (`src/models/FarmerProfile.js`)
```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('FarmerProfile', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    farmName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    groupName: {
      type: DataTypes.STRING(150), // Kelompok Tani / Gapoktan
      allowNull: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    // Lokasi Spasial PostGIS Point (Longitude, Latitude)
    location: {
      type: DataTypes.GEOMETRY('POINT', 4326),
      allowNull: false,
    },
    averageRating: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0.00,
    },
    totalReviews: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    coverImageUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  }, {
    tableName: 'farmer_profiles',
    timestamps: true,
  });
};
```

#### Model `UmkmProfile` (`src/models/UmkmProfile.js`)
```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('UmkmProfile', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    businessName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    businessCategory: {
      type: DataTypes.STRING(100), // Warung Makan, Katering, Toko Buah, dll.
      allowNull: false,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    location: {
      type: DataTypes.GEOMETRY('POINT', 4326),
      allowNull: false,
    },
  }, {
    tableName: 'umkm_profiles',
    timestamps: true,
  });
};
```

#### Model `HarvestListing` (`src/models/HarvestListing.js`)
```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('HarvestListing', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    farmerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    commodityName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    seasonType: {
      type: DataTypes.ENUM('regular', 'seasonal'),
      allowNull: false,
      defaultValue: 'regular',
    },
    harvestStatus: {
      type: DataTypes.ENUM('ready_stock', 'pre_order', 'out_of_stock'),
      allowNull: false,
      defaultValue: 'ready_stock',
    },
    unit: {
      type: DataTypes.STRING(20), // 'kg', 'ikat', 'karung', 'kuintal'
      allowNull: false,
    },
    pricePerUnit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    minimumOrderQty: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 1.0,
    },
    availableQty: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    grade: {
      type: DataTypes.STRING(20), // 'Grade A Super', 'Grade B Standard'
      allowNull: true,
    },
    estimatedHarvestDate: {
      type: DataTypes.DATEONLY, // Tanggal proyeksi jika panen musiman/pre-order
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    photos: {
      type: DataTypes.ARRAY(DataTypes.STRING), // URL gambar di MinIO
      defaultValue: [],
    },
  }, {
    tableName: 'harvest_listings',
    timestamps: true,
  });
};
```

#### Model `Order` / Negosiasi Kesepakatan (`src/models/Order.js`)
```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Order', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderCode: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
    },
    umkmId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    farmerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    harvestListingId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    unit: {
      type: DataTypes.STRING(20),
      allowNull: false, // 'kg', 'ikat', 'karung'
    },
    // Harga patokan awal dari listing petani
    listingPricePerUnit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    // Harga tawar-menawar yang sedang aktif
    currentOfferedPrice: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    // Harga final per unit setelah kedua pihak sepakat (Deal Locked)
    agreedPricePerUnit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    // Total nominal kesepakatan (quantity * agreedPricePerUnit)
    totalAgreedAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },
    // Status alur tawar-menawar ala inDrive
    negotiationStatus: {
      type: DataTypes.ENUM(
        'bidding',         // UMKM baru mengajukan tawaran awal
        'counter_offered', // Petani mengajukan harga tawar balik
        'deal_agreed',     // Kedua pihak sepakat pada harga final (Deal Locked)
        'in_fulfillment',  // Petani memanen/menyiapkan bahan baku
        'ready_for_pickup',// Barang siap diambil/dikirim
        'completed',       // Serah terima & pelunasan COD/Transfer selesai
        'cancelled',       // Dibatalkan oleh UMKM
        'rejected'         // Ditolak oleh Petani
      ),
      defaultValue: 'bidding',
      allowNull: false,
    },
    // Menandai siapa yang mengajukan harga penawaran terakhir
    lastOfferedBy: {
      type: DataTypes.ENUM('umkm', 'petani'),
      allowNull: false,
      defaultValue: 'umkm',
    },
    deliveryMethod: {
      type: DataTypes.ENUM('self_pickup', 'farmer_delivery', 'local_courier'),
      allowNull: false,
      defaultValue: 'self_pickup',
    },
    // Metode pelunasan langsung (tanpa payment gateway)
    paymentMethod: {
      type: DataTypes.ENUM('cod_cash', 'direct_transfer'),
      allowNull: false,
      defaultValue: 'cod_cash',
    },
    deliveryAddress: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    agreedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }, {
    tableName: 'orders',
    timestamps: true,
  });
};
```

#### Model `Review` (`src/models/Review.js`)
```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Review', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },
    farmerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    umkmId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
    },
    freshnessScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 },
    },
    accuracyScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: { min: 1, max: 5 },
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reviewPhotos: {
      type: DataTypes.ARRAY(DataTypes.STRING), // Link foto MinIO dari UMKM
      defaultValue: [],
    },
    farmerReply: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  }, {
    tableName: 'reviews',
    timestamps: true,
  });
};
```

---

## 6. Implementasi Query Spasial Terdekat (Sequelize + PostGIS)

Berikut adalah contoh fungsi controller Express.js untuk mencari petani terdekat dari titik koordinat UMKM dalam radius kilometer tertentu:

```javascript
// src/controllers/farmerController.js
const { Sequelize } = require('sequelize');
const { FarmerProfile, User, HarvestListing } = require('../models');

async function getNearbyFarmers(req, res) {
  try {
    const { lat, lng, radius_km = 20, category_id, season_type } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ error: 'Koordinat lat dan lng wajib diberikan' });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusMeters = parseFloat(radius_km) * 1000;

    // Titik acuan UMKM dalam format WKT (Point Longitude Latitude)
    const userLocationGeo = Sequelize.fn(
      'ST_SetSRID',
      Sequelize.fn('ST_MakePoint', longitude, latitude),
      4326
    );

    // Hitung jarak dalam kilometer
    const distanceAttr = [
      Sequelize.literal(`ST_Distance(location::geography, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography) / 1000`),
      'distance_km',
    ];

    // Kondisi filter spasial radius
    const whereConditions = Sequelize.where(
      Sequelize.fn(
        'ST_DWithin',
        Sequelize.literal('location::geography'),
        Sequelize.literal(`ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography`),
        radiusMeters
      ),
      true
    );

    const farmers = await FarmerProfile.findAll({
      attributes: {
        include: [distanceAttr],
      },
      where: whereConditions,
      include: [
        {
          model: User,
          attributes: ['name', 'phoneNumber', 'avatarUrl'],
        },
        {
          model: HarvestListing,
          where: {
            ...(season_type ? { seasonType: season_type } : {}),
            ...(category_id ? { categoryId: category_id } : {}),
          },
          required: false,
        },
      ],
      order: [[Sequelize.col('distance_km'), 'ASC']],
      limit: 50,
    });

    return res.status(200).json({
      success: true,
      count: farmers.length,
      data: farmers,
    });
  } catch (error) {
    console.error('Error getNearbyFarmers:', error);
    return res.status(500).json({ error: 'Gagal mencari petani terdekat' });
  }
}

module.exports = { getNearbyFarmers };
```

---

## 7. Struktur Folder Proyek Rekomendasi (Fullstack: Next.js + Express.js)

```
HarvestIn/
├── SPECIFICATION.md              # Spesifikasi teknis & blueprint implementasi
├── STANDARD_CODE.md              # Acuan standar kode & checklist keamanan pentest
├── mockup/
│   ├── code.html                 # Acuan desain & interaktivitas UI utama (Tailwind + Leaflet)
│   └── screen.png                # Tangkapan layar referensi tampilan
│
├── backend/                      # Backend Server: Express.js (JavaScript Murni)
│   ├── package.json              # express, sequelize, pg, pg-hstore, minio, multer, cors, dotenv
│   ├── .env.example              # Konfigurasi DB, MinIO, JWT
│   └── src/
│       ├── config/
│       │   ├── database.js       # Koneksi Sequelize & PostGIS extension
│       │   └── minio.js          # Inisialisasi MinIO Client & bucket policy
│       ├── models/
│       │   ├── index.js          # Relasi asosiasi Sequelize
│       │   ├── User.js
│       │   ├── FarmerProfile.js
│       │   ├── UmkmProfile.js
│       │   ├── Category.js
│       │   ├── HarvestListing.js
│       │   ├── Order.js          # Model kesepakatan & tawar-menawar inDrive
│       │   └── Review.js         # Ulasan multi-kriteria
│       ├── middlewares/
│       │   ├── auth.js           # JWT verification & RBAC guard
│       │   ├── upload.js         # Multer memory storage untuk upload foto
│       │   └── multerErrorHandler.js
│       ├── services/
│       │   ├── storageService.js # Helper upload buffer ke MinIO
│       │   └── notifService.js   # WhatsApp notification helper
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── farmerController.js
│       │   ├── harvestController.js
│       │   ├── orderController.js
│       │   └── reviewController.js
│       ├── routes/
│       │   └── api.js
│       └── app.js
│
└── frontend/                     # Frontend Client: Next.js (TypeScript + Tailwind CSS)
    ├── package.json              # next, react, react-dom, leaflet, @types/leaflet, tailwindcss
    ├── tsconfig.json
    ├── tailwind.config.ts        # Palette: emerald-700, amber-500, background #f7f9ff
    └── src/
        ├── app/
        │   ├── layout.tsx        # Nunito Sans font injection, metadata SEO
        │   └── page.tsx          # 12-Column Split Workspace (Map + Listing Panel)
        ├── components/
        │   ├── layout/
        │   │   ├── TopAppBar.tsx # Brand HarvestIn, GPS Titik Usaha, Tawaran Aktif badge
        │   │   ├── FilterBar.tsx # Slider Radius km, Tabs Reguler/Musiman, Dropdown Kategori
        │   │   └── Footer.tsx
        │   ├── map/
        │   │   └── LeafletMap.tsx # Dynamic import (no-SSR), Custom DivIcons, Radius Circle
        │   ├── listings/
        │   │   ├── BiddingBanner.tsx # inDrive-Style Banner edukasi 0% fee
        │   │   ├── ListingCard.tsx   # Kartu komoditas reguler vs musiman
        │   │   └── ListingList.tsx   # Scrollable list card container
        │   └── modals/
        │       ├── DealModal.tsx     # Modal tawar-menawar harga (Bidding & Counter-offer)
        │       └── ReviewModal.tsx   # Modal ulasan multi-kriteria (3 bar skor & foto MinIO)
        ├── types/
        │   └── index.ts              # Interface Farmer, Commodity, DealOffer, Review
        └── services/
            └── api.ts                # Axios/Fetch client ke backend Express.js
```

---

## 8. Rencana Implementasi Bertahap (Roadmap)

Rencana implementasi dirancang berurutan dengan memastikan tampilan antarmuka dan interaktivitas sistem identik secara presisi (*pixel-perfect & behavior-identical*) dengan referensi prototipe [mockup/code.html](file:///c:/ARIQ/CODING/batch46/HarvestIn/mockup/code.html):

### Fase 1: Setup Proyek Fullstack & Inisialisasi Database (Data Seeder Mockup)
1. **Inisialisasi Backend:**
   - Inisialisasi folder `backend/` dengan Express.js (JavaScript murni), Sequelize ORM, PostgreSQL + PostGIS extension (`CREATE EXTENSION IF NOT EXISTS postgis;`).
   - Setup MinIO storage client helper (`src/services/storageService.js`) dan pembuatan bucket `harvestin-media`.
   - Setup migrasi model Sequelize (`User`, `FarmerProfile`, `UmkmProfile`, `Category`, `HarvestListing`, `Order`, `Review`).
   - **Database Seeder Data Mockup:** Mengisi database dengan titik acuan UMKM Warung Bu Siti Bandung Kulon `[-6.9175, 107.5750]`, 4 petani mitra (Pak Asep Ridwan, Ibu Warsini, Pak Dadang, Kang Yayan), 4 kategori (`rempah`, `sayur`, `buah`, `palawija`), serta contoh ulasan terverifikasi Warung Katering Bu Endang (Order #HB-2026-081) sesuai tabel acuan seksi 3.5.4.
2. **Inisialisasi Frontend:**
   - Inisialisasi folder `frontend/` menggunakan Next.js (TypeScript) dan Tailwind CSS.
   - Konfigurasi `tailwind.config.ts` dengan palet warna: emerald-700 (`#047857`), emerald-800 (`#065f46`), amber-500, canvas background `#f7f9ff`, serta integrasi Google Font `Nunito Sans` pada `layout.tsx`.

### Fase 2: Pembangunan Komponen Antarmuka Utama (Sesuai `code.html`)
1. **Top App Bar (`TopAppBar.tsx`):**
   - Brand logo 🌾 HarvestIn dengan badge `📍 B2B First Supplier`.
   - Indikator Titik Usaha GPS aktif dengan teks lokasi acuan dan tombol pintas `Ubah`.
   - Tombol lonceng penawaran aktif dengan indikator animasi titik amber berkedip (`animate-ping`).
   - Avatar profil UMKM (`WS - Warung Bu Siti - UMKM Kuliner`).
2. **Filter & Control Bar (`FilterBar.tsx`):**
   - Slider interaktif radius jarak (`min 5`, `max 50`, `step 5`) dengan label dinamis `< 20 km`.
   - Tombol tabs siklus panen: `Semua Panen`, `Panen Reguler (Harian)`, dan `Musiman (Pre-Order)` berindikator titik oranye.
   - Dropdown filter kategori hasil bumi (`all`, `rempah`, `sayur`, `buah`, `palawija`) dan tombol `Reset`.
3. **Panel Listing Komoditas (`ListingList.tsx` & `ListingCard.tsx`):**
   - Banner edukasi negosiasi inDrive 0% biaya admin platform dengan gradasi hijau tua.
   - Kartu komoditas panen reguler (Cabai Rawit, Bawang Merah, Sawi Pakcoy) dengan badge jarak, kesiapan petik, harga patokan, kapasitas, ulasan bintang, tombol `Lihat Review`, dan CTA `Tawar Harga →`.
   - Kartu komoditas musiman (Mangga Gedong Gincu) dengan border dan latar amber halus, badge proyeksi panen raya, dan CTA `Pre-Order Panen →`.

### Fase 3: Integrasi Peta Geospasial Leaflet.js
1. **Dynamic Import Leaflet (No-SSR):**
   - Memastikan Leaflet.js dimuat secara aman pada sisi klien tanpa mengalami konflik *window undefined* pada Next.js SSR.
2. **Marker & Visualisasi Geospasial:**
   - Marker Toko UMKM 🏪 pada koordinat `[-6.9175, 107.5750]`.
   - Lingkaran radius visual dinamis (`L.circle`) berwarna hijau `#2e7d32` transparan yang otomatis membesar/mengecil mengikuti input slider radius.
   - Marker custom pin petani tangan pertama (`L.divIcon`): pin hijau 🌿 (*Ready Stock*) dan pin oranye 🗓️ (*Pre-Order Musiman*).
   - Pop-up interaktif detail kebun dengan tombol langsung `Tawar Harga Langsung`.
3. **Sinkronisasi Filter Interaktif:**
   - Filter kartu listing dan pin peta Leaflet secara reaktif berdasarkan formula gabungan: `(distance <= radius) && (season == activeSeason) && (category == activeCategory)`.
   - Pembaruan dinamis teks keterangan jumlah kebun yang ditemukan (`#found-count`).

### Fase 4: Engine Tawar-Menawar Dua Arah (inDrive Style) & Modal Negosiasi
1. **Modal Tawar-Menawar Harga (`DealModal.tsx`):**
   - Modal mengambang fixed inset dengan efek backdrop blur (`z-[2000]`).
   - Info komoditas, petani, harga acuan patokan, dan formula kalkulasi harga awal diskon wajar `Math.round(basePrice * 0.91 / 500) * 500`.
   - Input kuantitas grosir dan target harga penawaran dengan kalkulasi total nilai transaksi realtime (*Tanpa potongan admin*).
   - Pilihan metode serah terima & pembayaran langsung: Ambil ke kebun (COD saat timbang), Antar oleh petani/armada lokal, atau Transfer bank langsung setelah cek fisik.
   - Simulasi alur respon *counter-offer* petani (`#counter-offer-box`) lengkap dengan opsi `Tolak` atau `Sepakati (Deal Locked)`.
2. **Backend Order State Transitions:**
   - Endpoint pembuatan tawaran (`POST /api/v1/orders/bid`).
   - Endpoint tawar balik petani (`POST /api/v1/orders/:id/counter`).
   - Endpoint penguncian kesepakatan (`POST /api/v1/orders/:id/accept-deal`).

### Fase 5: Modul Ulasan Terverifikasi & Manajemen Bukti Media MinIO
1. **Modal Ulasan Multi-Kriteria (`ReviewModal.tsx`):**
   - Visualisasi rating agregat 4.9/5.0 dan badge verifikasi `✓ 100% Pembeli Riil`.
   - 3 Progress bar penilaian transparan: Kesegaran Produk (98%), Akurasi Grade Sortir (96%), Ketepatan Waktu & Komunikasi WhatsApp (100%).
   - Kartu ulasan pembeli riil dengan nomor pesanan order, komentar kepuasan, thumbnail foto bukti timbangan digital/kondisi fisik dari MinIO, dan kotak tanggapan resmi petani.
2. **Pipeline Media MinIO + Multer:**
   - Endpoint pengunggahan berkas bukti ulasan oleh UMKM via Express Multer `memoryStorage` dengan filter MIME ketat dan limit 5 MB.
   - Streaming buffer langsung ke bucket `harvestin-media` MinIO tanpa residu di disk server lokal.

### Fase 6: Pengujian, Validasi Paritas Mockup & Audit Keamanan
1. **Validasi Paritas Mockup Visual:**
   - Memastikan seluruh elemen visual, ukuran spasi, warna, tata letak 12-kolom, dan interaktivitas pada frontend Next.js 100% identik dengan [mockup/code.html](file:///c:/ARIQ/CODING/batch46/HarvestIn/mockup/code.html).
2. **Verifikasi Keamanan Pentest Sesuai `STANDARD_CODE.md`:**
   - Parameterized query PostGIS (`ST_DWithin`, `ST_Distance`) untuk perlindungan SQL Injection.
   - Ownership guard & RBAC authorization pada alur transaksi dan penulisan ulasan.
   - Sanitasi input dan proteksi XSS/CSRF menggunakan Helmet & CORS terkonfigurasi.
