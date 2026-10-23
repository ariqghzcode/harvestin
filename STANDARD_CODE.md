# PANDUAN STANDAR KODE & KEAMANAN SISTEM (STANDARD CODE & SECURITY BEST PRACTICES)
*Proyek: Platform B2B HarvestIn (Express.js, Sequelize ORM, PostgreSQL/PostGIS, MinIO)*

---

## 1. Filosofi & Prinsip Desain Kode

Untuk memastikan basis kode HarvestIn tetap rapi, mudah dibaca (*readable*), modular, mudah dipelihara (*maintainable*), dan siap diaudit dalam uji penetrasi (*pentest-ready*), seluruh tim pengembang wajib mematuhi prinsip berikut:

1. **Separation of Concerns (SoC) & Layered Architecture:**
   - **Router:** Hanya mendefinisikan rute HTTP, middleware pengaman, dan menghubungkan ke controller.
   - **Middleware:** Bertanggung jawab atas autentikasi, otorisasi RBAC, validasi skema input, dan penanganan file upload Multer.
   - **Controller:** Mengatur orkestrasinya HTTP (*request parsing*, pemanggilan service, dan pengiriman respons terstandardisasi).
   - **Service / Business Logic:** Tempat seluruh logika bisnis, kalkulasi harga, alur transaksi, dan komunikasi dengan MinIO atau API pihak ketiga.
   - **Model / Data Access Layer:** Definisi entitas basis data menggunakan Sequelize ORM, relasi, dan fungsi-fungsi query spesifik.
2. **KISS & DRY (Keep It Simple, Stupid & Don't Repeat Yourself):**
   - Hindari duplikasi logika; buat modul utilitas/helper untuk fungsi yang dipakai berulang (contoh: kalkulator jarak, formatter respons JSON, pengunggah MinIO).
3. **Fail-Secure & Defense-in-Depth:**
   - Setiap lapisan (API Gateway/Middleware, Controller, Service, Database) harus memiliki validasi tersendiri. Jangan pernah mempercayai data dari sisi klien (*Never Trust Client Input*).

---

## 2. Standar Struktur & Konvensi Penamaan

### 2.1 Konvensi Penamaan (Naming Conventions)
| Tipe Entitas | Konvensi | Contoh |
| :--- | :--- | :--- |
| **Nama File / Direktori** | `camelCase` atau `kebab-case` konsisten | `authController.js`, `storageService.js` |
| **Model Sequelize** | `PascalCase` (Singular) | `FarmerProfile.js`, `HarvestListing.js` |
| **Tabel Basis Data** | `snake_case` (Plural) | `farmer_profiles`, `harvest_listings` |
| **Kolom Basis Data** | `snake_case` (Database) & `camelCase` (Model field) | `created_at` $\leftrightarrow$ `createdAt` |
| **Variabel & Fungsi** | `camelCase` deskriptif (kata kerja untuk fungsi) | `getNearbyFarmers`, `isValidCoordinate` |
| **Konstanta / Environment** | `UPPER_SNAKE_CASE` | `JWT_SECRET`, `MAX_FILE_SIZE_BYTES` |
| **Class** | `PascalCase` | `AppError`, `DatabaseConnection` |

### 2.2 Struktur Modular Direktori
```
src/
├── config/             # Konfigurasi database, MinIO, logger, environment
├── constants/          # Nilai konstan (roles, order status, http codes)
├── controllers/        # Request & Response handler
├── middlewares/        # Auth, RBAC, Validator, Multer, ErrorHandler, RateLimiter
├── models/             # Definisi model Sequelize & asosiasi relasi
├── routes/             # Definisi endpoint RESTful API
├── services/           # Logika bisnis & integrasi eksternal (MinIO, WA)
├── utils/              # Helper murni (custom error, response formatter)
└── validations/        # Skema validasi input (Express-Validator / Joi)
```

---

## 3. Standar Keamanan Industri (OWASP Top 10 & Pentest-Ready Guidelines)

Platform ini harus mampu melewati audit penetrasi (*black-box*, *grey-box*, maupun *white-box pentest*). Berikut adalah aturan ketat implementasinya:

### 3.1 Pencegahan Injeksi (Injection Prevention - SQL & NoSQL)
- **Wajib Menggunakan Parameterized Query:** Dilarang keras melakukan konkatenasi string secara langsung ke dalam query database.
- **Aturan Sequelize Literal:**
  ```javascript
  // ❌ SANGAT DILARANG (Rentan SQL Injection):
  const farmers = await FarmerProfile.findAll({
    where: Sequelize.literal(`farm_name = '${req.query.name}'`)
  });

  // ✅ BENAR & WAJIB (Menggunakan Bind Parameter atau ORM Helper):
  const farmers = await FarmerProfile.findAll({
    where: {
      farmName: { [Op.iLike]: `%${req.query.name}%` }
    }
  });

  // ✅ BENAR untuk Fungsi PostGIS Spasial (Bind Param):
  const whereSpatial = Sequelize.where(
    Sequelize.fn('ST_DWithin',
      Sequelize.literal('location::geography'),
      Sequelize.fn('ST_SetSRID', Sequelize.fn('ST_MakePoint', parseFloat(lng), parseFloat(lat)), 4326),
      radiusMeters
    ),
    true
  );
  ```

### 3.2 Broken Access Control & IDOR (Insecure Direct Object Reference)
- **Role-Based Access Control (RBAC):** Setiap rute privat dilindungi verifikasi peran (`petani`, `umkm`, `admin`).
- **Verifikasi Kepemilikan Resource (Ownership Guard):**
  Sebelum mengedit atau menghapus listing panen atau profil, sistem **wajib** memeriksa apakah resource tersebut benar-benar milik pengguna yang sedang login.
  ```javascript
  // Contoh Guard Kepemilikan Panen:
  const listing = await HarvestListing.findByPk(req.params.id);
  if (!listing) throw new NotFoundError('Listing tidak ditemukan');

  // Pastikan ID petani pembuat listing sama dengan ID petani di token JWT
  if (listing.farmerId !== req.user.farmerProfileId && req.user.role !== 'admin') {
    throw new ForbiddenError('Anda tidak memiliki hak akses untuk mengubah data ini!');
  }
  ```

### 3.3 Autentikasi & Manajemen Sesi yang Aman
- **Hashing Password Kuat:** Wajib menggunakan algoritma `bcryptjs` atau `argon2` dengan *salt rounds* minimal **12**.
  ```javascript
  const bcrypt = require('bcryptjs');
  const hashedPassword = await bcrypt.hash(password, 12);
  ```
- **JWT (JSON Web Token) Best Practices:**
  - Masa berlaku token akses (*Access Token*) pendek: maksimal **15 - 30 menit**.
  - Menggunakan *Refresh Token* terenkripsi yang disimpan dengan atribut `HttpOnly`, `Secure`, dan `SameSite=Strict` pada Cookie atau tabel token rotasi.
  - Jangan pernah menyimpan informasi sensitif (password, PIN, NIK) di dalam *payload* JWT.
- **Brute Force Defense:** Pasang *rate limiter* khusus pada endpoint login dan registrasi.

### 3.4 Security Headers & Hardening Server (Helmet & CORS)
- **Gunakan Helmet:** Mengamankan header HTTP bawaan Express:
  - Menyembunyikan header `X-Powered-By: Express` (mencegah *fingerprinting* teknologi).
  - Mengaktifkan HSTS (*HTTP Strict Transport Security*).
  - Mengaktifkan `X-Content-Type-Options: nosniff`.
  - Mencegah Clickjacking dengan `X-Frame-Options: DENY`.
- **CORS Ketat:** Whitelist domain frontend secara eksplisit. Dilarang menggunakan wildcard `origin: '*'` pada mode produksi.

```javascript
// src/config/security.js
const helmet = require('helmet');
const cors = require('cors');

const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',');

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Akses diblokir oleh kebijakan CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

module.exports = { helmet: helmet(), corsOptions: cors(corsOptions) };
```

### 3.5 Keamanan Berkas & Penanganan Upload (Multer & MinIO Pentest Hardening)
- **Mencegah Path Traversal:** Jangan gunakan nama berkas asli dari pengguna (`req.file.originalname`) sebagai nama berkas di penyimpanan. Selalu gunakan penamaan UUID acak baru:
  ```javascript
  const uniqueName = `${folder}/${Date.now()}-${crypto.randomUUID()}${extension}`;
  ```
- **Validasi Magic Bytes (File Signature):** Selain memeriksa `mimetype` Multer, validasi byte awal berkas menggunakan pustaka seperti `file-type` untuk mencegah penyusupan skrip berbahaya (misal: berkas `.php` atau `.exe` yang diubah ekstensinya menjadi `.jpg`).
- **Penyimpanan Memory Storage:** Gunakan RAM buffer (`multer.memoryStorage()`) untuk mencegah eksekusi file liar di direktori server lokal.
- **Isolasi Bucket MinIO:** Pastikan bucket tidak terekspos dengan hak akses penulisan publik (`s3:PutObject` hanya boleh melalui *Secret Key* backend, bukan dari browser langsung).

### 3.6 Rate Limiting & DoS Protection
- Batasi jumlah *request* dari satu IP menggunakan `express-rate-limit`.
- Pisahkan ambang batas untuk rute umum vs rute sensitif (seperti login dan upload foto).
```javascript
const rateLimit = require('express-rate-limit');

// Rate limiter umum: maks 100 request per 15 menit per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat lagi.' }
});

// Rate limiter otentikasi: maks 5 percobaan gagal per 15 menit
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, error: 'Terlalu banyak percobaan autentikasi. Akun ditangguhkan sementara demi keamanan.' }
});
```

---

## 4. Standar Validasi Input & Sanitasi Data

Semua data yang masuk dari `req.body`, `req.query`, dan `req.params` harus divalidasi dan disanitasi sebelum masuk ke logika bisnis:

1. **Gunakan Validator Terpusat (contoh: `express-validator`):**
   ```javascript
   // src/validations/harvestValidation.js
   const { body } = require('express-validator');

   const validateCreateHarvest = [
     body('title')
       .trim()
       .notEmpty().withMessage('Judul komoditas wajib diisi')
       .isLength({ max: 200 }).withMessage('Judul maksimal 200 karakter')
       .escape(), // Sanitasi dari XSS
     body('pricePerUnit')
       .isFloat({ min: 100 }).withMessage('Harga per unit minimal Rp 100'),
     body('availableQty')
       .isFloat({ min: 0.1 }).withMessage('Kuantitas panen minimal 0.1 unit'),
     body('seasonType')
       .isIn(['regular', 'seasonal']).withMessage('Tipe panen harus bernilai regular atau seasonal'),
   ];
   ```
2. **Pencegahan Cross-Site Scripting (XSS):**
   - Sanitasi teks dari tag HTML berbahaya menggunakan pembersih string (*strip tags* atau *html escaping*).
   - Pastikan header respons menyertakan `Content-Type: application/json; charset=utf-8`.

---

## 5. Standar Format Respon API & Penanganan Error

Untuk memudahkan integrasi frontend dan menghindari kebocoran data (*data leakage*):

### 5.1 Standar Envelope JSON
Semua endpoint wajib mengembalikan format struktur seragam:

**Respons Berhasil (Success):**
```json
{
  "success": true,
  "message": "Data petani terdekat berhasil ditemukan",
  "data": [ ... ],
  "meta": {
    "total": 42,
    "page": 1,
    "limit": 10
  }
}
```

**Respons Gagal (Error):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data yang dikirim tidak valid",
    "details": [
      { "field": "pricePerUnit", "message": "Harga per unit minimal Rp 100" }
    ]
  }
}
```

### 5.2 Kelas Custom Error Terstandarisasi
```javascript
// src/utils/errors.js
class AppError extends Error {
  constructor(message, statusCode, errorCode = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.isOperational = true; // Error yang dapat diprediksi secara bisnis
    Error.captureStackTrace(this, this.constructor);
  }
}

class BadRequestError extends AppError {
  constructor(message, details = null) {
    super(message, 400, 'BAD_REQUEST', details);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Otentikasi diperlukan') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Akses ditolak') {
    super(message, 403, 'FORBIDDEN');
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Sumber daya tidak ditemukan') {
    super(message, 404, 'NOT_FOUND');
  }
}

module.exports = { AppError, BadRequestError, UnauthorizedError, ForbiddenError, NotFoundError };
```

### 5.3 Global Error Handling Middleware
**Aturan Pentest:** Dilarang membocorkan *stack trace* database, struktur query SQL, atau variabel internal sistem ke klien di lingkungan produksi (`NODE_ENV === 'production'`).

```javascript
// src/middlewares/errorHandler.js
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Terjadi kesalahan internal pada server';
  let errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';

  // Jangan bocorkan detail internal database kepada pengguna luar
  if (err.name === 'SequelizeDatabaseError') {
    statusCode = 500;
    message = 'Terjadi kendala pada pemrosesan basis data';
    errorCode = 'DATABASE_ERROR';
  }

  const response = {
    success: false,
    error: {
      code: errorCode,
      message: message,
      ...(err.details ? { details: err.details } : {}),
      ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
    },
  };

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
```

---

## 6. Standar Logging & Audit Trail

1. **Gunakan Winston / Pino untuk Structured JSON Logging:**
   - Rekam riwayat transaksi penting (pemesanan, perubahan status panen, registrasi).
   - Format log menyertakan: `timestamp`, `level` (INFO, WARN, ERROR), `userId`, `ipAddress`, `action`, dan `statusCode`.
2. **Sanitasi Data Sensitif pada Log (Log Redaction):**
   - **Dilarang mencatat:** Kata sandi, nomor kartu, token JWT lengkap, atau data identitas pribadi (NIK/KTP) dalam file log.
   ```javascript
   // Filter otomatis sebelum menulis log
   const sanitizeLogData = (data) => {
     const clone = { ...data };
     if (clone.password) clone.password = '***REDACTED***';
     if (clone.token) clone.token = '***REDACTED***';
     return clone;
   };
   ```

---

## 7. Standar Kualitas Kode (Linter, Formatter & Git Workflow)

### 7.1 ESLint & Prettier
- Menggunakan konfigurasi standar industri (`eslint:recommended`).
- Aturan wajib:
  - `no-unused-vars`: Error (mencegah variabel mubazir).
  - `no-console`: Warn di dev, Error di produksi (gunakan logger resmi).
  - `eqeqeq`: Error (wajib menggunakan perbandingan identik `===` dan `!==`).
  - Indentasi 2 spasi, tanda kutip tunggal (`singleQuote: true`), titik koma konsisten (`semi: true`).

### 7.2 Conventional Commits
Format pesan commit Git wajib terstruktur:
- `feat: Menambahkan modul pencarian spasial petani terdekat`
- `fix: Memperbaiki validasi batasan ukuran berkas pada multer`
- `security: Menerapkan rate limiter pada endpoint login`
- `refactor: Restrukturisasi service MinIO storage`
- `docs: Menambahkan dokumen panduan keamanan kode`

---

## 8. Checklist Kesiapan Penetration Testing (Pentest Checklist)

Sebelum aplikasi dirilis ke tahap produksi, verifikasi seluruh item checklist berikut:

- [ ] **SQL Injection:** Seluruh query dinamis terikat parameter (*parameterized*) dan tidak ada penggabungan string query mentah.
- [ ] **XSS (Cross-Site Scripting):** Seluruh input teks disanitasi dan respon API menyertakan header keamanan `X-Content-Type-Options: nosniff`.
- [ ] **IDOR (Insecure Direct Object Reference):** Pengguna tidak dapat mengedit/menghapus data petani lain hanya dengan mengganti parameter UUID di URL.
- [ ] **Broken Authentication:** Password di-hash dengan bcrypt 12 rounds, token kadaluarsa dalam waktu wajar, dan ada proteksi brute-force login.
- [ ] **Security Headers:** Helmet terpasang aktif, `X-Powered-By` dinonaktifkan, dan CORS diatur spesifik.
- [ ] **File Upload Vulnerabilities:** Menggunakan `multer.memoryStorage()`, MIME type tervalidasi, ukuran dibatasi 5 MB, dan penamaan berkas di MinIO menggunakan UUID acak.
- [ ] **Information Leakage:** Pesan error di mode produksi tidak menampilkan *stack trace*, versi modul, atau kredensial database.
- [ ] **CORS Configuration:** Tidak menggunakan wildcard `*` untuk origin yang membutuhkan kredensial/cookie.
- [ ] **Dependency Audit:** Jalankan `npm audit` dan pastikan 0 kerentanan kritis (*critical/high vulnerabilities*).
- [ ] **Environment Safety:** File `.env` masuk ke `.gitignore` dan tidak pernah ter-commit ke repositori publik.
