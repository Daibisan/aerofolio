# Diagram Arsitektur & Alur Data Sistem

Dokumen ini berisi spesifikasi visual untuk perilaku transisi status (*State Machine*) dan alur pertukaran data utama (*Sequence Diagrams*) pada sistem **Student Portfolio & Verification**.

## 1. State Machine Diagram

### 1.1 Siklus Hidup Verifikasi Prestasi (`student_achievements.status`)

Mengatur alur status pengajuan prestasi mahasiswa, proses peninjauan oleh admin, hingga mekanisme revisi dan pengajuan ulang (*resubmit*).

```mermaid
stateDiagram-v2
    [*] --> pending : Mahasiswa mengajukan prestasi baru
    
    pending --> verified : Admin menyetujui pengajuan\n[alasan penolakan dikosongkan]
    pending --> rejected : Admin menolak pengajuan\n[wajib menyertakan alasan penolakan]
    
    verified --> rejected : Admin mencabut verifikasi\n[wajib menyertakan alasan penolakan]
    
    rejected --> pending : Mahasiswa merevisi & mengajukan ulang\n[alasan penolakan di-reset ke null]
    
    verified --> [*] : Dihapus oleh mahasiswa
    pending --> [*] : Dihapus oleh mahasiswa
    rejected --> [*] : Dihapus oleh mahasiswa
```

### 1.2 Visibilitas Portofolio Mahasiswa (`student_profiles.portfolio_visibility`)

Mengatur status publikasi profil mahasiswa beserta syarat kelengkapan data sebelum dapat dilihat oleh pengunjung publik.

```mermaid
stateDiagram-v2
    [*] --> private : Registrasi akun baru (default)
    
    private --> public : Mahasiswa mengubah visibilitas ke Public [Syarat = bio & foto profil wajib terisi]
    public --> private : Mahasiswa mengubah visibilitas ke Private
```

## 2. Data Flow (Sequence Diagrams)

### 2.1 Autentikasi & Registrasi Mahasiswa (Auth)

Menjelaskan proses pembuatan dua entitas sekaligus (`users` untuk kredensial login kampus dan `student_profiles` untuk biodata) dalam satu transaksi database.

```mermaid
sequenceDiagram
    actor Student
    participant FE as Frontend
    participant API as Backend API
    participant DB as Database

    Note over Student, DB: Alur 1A: Registrasi Akun Mahasiswa Baru
    Student->>FE: Isi form registrasi (email kampus, password, nama, NIM, prodi)
    FE->>API: POST /api/auth/register (JSON)
    API->>API: Validasi format input & domain email kampus
    API->>DB: SELECT user BY email OR student_profile BY nim
    DB-->>API: Return hasil pengecekan duplikasi
    alt Email atau NIM sudah terdaftar
        API-->>FE: 409 Conflict (Email atau NIM sudah digunakan)
    else Data valid & unik
        API->>API: Enkripsi (hash) password
        API->>DB: BEGIN TRANSACTION -> INSERT users & INSERT student_profiles (visibility = 'private')
        DB-->>API: Return user & profile baru
        API->>API: Generate token autentikasi (JWT)
        API-->>FE: 201 Created (token + info pengguna)
    end

    Note over Student, DB: Alur 1B: Login Pengguna (Student & Admin)
    Student->>FE: Masukkan email kampus & password
    FE->>API: POST /api/auth/login (JSON)
    API->>DB: SELECT user BY email
    DB-->>API: Return record user (password_hash, role)
    API->>API: Verifikasi kecocokan password
    alt Kredensial tidak cocok
        API-->>FE: 401 Unauthorized (Kredensial tidak valid)
    else Kredensial valid
        API->>API: Generate token autentikasi (JWT)
        API-->>FE: 200 OK (token + info pengguna)
    end
```

### 2.2 Submit & Resubmit Achievement (Local Disk Storage)

Menjelaskan bagaimana server menangani unggahan berkas dengan penamaan unik berbasis UUID serta pembersihan berkas lama dari penyimpanan lokal saat mahasiswa melakukan revisi.

```mermaid
sequenceDiagram
    actor Student
    participant FE as Frontend
    participant API as Backend API
    participant Disk as Local Storage (/uploads)
    participant DB as Database

    Note over Student, DB: Alur 2A: Pengajuan Prestasi Baru
    Student->>FE: Isi form prestasi & pilih file sertifikat (PDF/JPG/PNG)
    FE->>API: POST /api/students/me/achievements (multipart/form-data + Token)
    API->>API: Verifikasi token & hak akses role student
    API->>Disk: Simpan file ke /uploads/achievements/{uuid}.{ext}
    Disk-->>API: Return relative path (/uploads/achievements/{uuid}.{ext})
    API->>API: Validasi kelengkapan & tipe data input
    API->>DB: INSERT student_achievements (status = 'pending', evidence_url)
    DB-->>API: Return record prestasi baru
    API-->>FE: 201 Created (data prestasi)

    Note over Student, DB: Alur 2B: Revisi & Resubmit Prestasi (Partial Update)
    Student->>FE: Perbaiki data / ganti file sertifikat baru
    FE->>API: PATCH /api/students/me/achievements/:id (multipart/form-data + Token)
    API->>DB: SELECT achievement BY id
    DB-->>API: Return record lama (student_profile_id, evidence_url lama)
    API->>API: Cek kepemilikan data mahasiswa
    opt Ada file bukti baru yang diunggah
        API->>Disk: Simpan file baru & hapus file lama dari /uploads
        Disk-->>API: Return file path baru
    end
    API->>DB: UPDATE data, status = 'pending', rejection_reason = null
    DB-->>API: Return record terbarui
    API-->>FE: 200 OK (status kembali ke 'pending')
```

### 2.3 Verifikasi Prestasi oleh Admin (Admin Verification)

Menjelaskan alur peninjauan dokumen bukti oleh admin serta pengecekan kondisi (*guard condition*) sebelum mengubah status pengajuan menjadi `verified` atau `rejected`.

```mermaid
sequenceDiagram
    actor Admin
    participant FE as Frontend
    participant API as Backend API
    participant Disk as Local Storage (/uploads)
    participant DB as Database

    Admin->>FE: Buka halaman antrean verifikasi
    FE->>API: GET /api/admin/achievements?status=pending (+ Token Admin)
    API->>DB: SELECT achievements WHERE status = 'pending' JOIN student_profiles
    DB-->>API: Daftar pengajuan pending
    API-->>FE: 200 OK (list pengajuan)

    Admin->>FE: Klik lihat bukti sertifikat
    FE->>Disk: GET /uploads/achievements/{uuid}.pdf
    Disk-->>FE: Render file PDF/gambar di browser

    alt Admin Menyetujui (Approve)
        Admin->>FE: Klik Approve
        FE->>API: PATCH /api/admin/achievements/:id/verify (+ Token Admin)
        API->>DB: SELECT status FROM student_achievements WHERE id = :id
        DB-->>API: Return status saat ini
        API->>API: Cek guard: pastikan status == 'pending'
        API->>DB: UPDATE status = 'verified', rejection_reason = null
        DB-->>API: Updated
        API-->>FE: 200 OK (status: 'verified')
    else Admin Menolak (Reject)
        Admin->>FE: Klik Reject & isi alasan penolakan
        FE->>API: PATCH /api/admin/achievements/:id/reject (JSON: rejection_reason)
        API->>API: Validasi input: pastikan alasan penolakan tidak kosong
        API->>DB: SELECT status FROM student_achievements WHERE id = :id
        DB-->>API: Return status saat ini
        API->>API: Cek guard: pastikan status != 'rejected'
        API->>DB: UPDATE status = 'rejected', rejection_reason = input alasan
        DB-->>API: Updated
        API-->>FE: 200 OK (status: 'rejected')
    end
```

### 2.4 Agregasi Statistik Dashboard (Student & Admin)

Menjelaskan pengumpulan metrik statistik dari beberapa tabel secara paralel untuk meringkas ringkasan data dashboard.

```mermaid
sequenceDiagram
    actor User as Student / Admin
    participant FE as Frontend
    participant API as Backend API
    participant DB as Database

    User->>FE: Buka halaman Dashboard
    FE->>API: GET /api/students/me/dashboard (atau /api/admin/dashboard) + Token
    API->>API: Verifikasi token & hak akses role
    par Query Agregasi Paralel
        API->>DB: COUNT prestasi dikelompokkan berdasarkan status (pending, verified, rejected)
        DB-->>API: Statistik status prestasi
    and
        API->>DB: COUNT entitas pendukung (organisasi, pelatihan, pengabdian / total mahasiswa)
        DB-->>API: Statistik jumlah entitas
    and
        API->>DB: SELECT 5 pengajuan terbaru (Student) / Tren tahunan & Top Prodi (Admin)
        DB-->>API: Data list/chart terbaru
    end
    API->>API: Susun objek JSON terstruktur
    API-->>FE: 200 OK (summary_metrics, stats, recent/chart data)
```

### 2.5 Eksplorasi Portofolio Publik (Public Portfolio View)

Menjelaskan mekanisme pengambilan data profil publik tanpa autentikasi, penerapan logika *fallback* email kontak (`personal_email ?? users.email`), serta penyaringan prestasi yang hanya menampilkan status `verified`.

```mermaid
sequenceDiagram
    actor Visitor as Pengunjung Publik
    participant FE as Frontend
    participant API as Backend API
    participant DB as Database

    Visitor->>FE: Buka halaman detail portofolio (/portfolios/:nim)
    FE->>API: GET /api/portfolios/:nim (Tanpa Token)
    API->>DB: SELECT student_profile JOIN users WHERE nim = :nim AND portfolio_visibility = 'public'
    DB-->>API: Return profil & email kampus (atau null)
    alt Profil tidak ditemukan atau berstatus 'private'
        API-->>FE: 404 Not Found (Portofolio tidak ditemukan)
    else Profil berstatus 'public'
        API->>API: Hitung contact_email = personal_email ?? users.email
        par Ambil Item Portofolio Mahasiswa
            API->>DB: SELECT student_achievements WHERE profile_id = :id AND status = 'verified'
            DB-->>API: Daftar prestasi terverifikasi
        and
            API->>DB: SELECT organizations, trainings, community_services WHERE profile_id = :id
            DB-->>API: Daftar aktivitas pendukung
        end
        API-->>FE: 200 OK (biodata, contact_email, verified achievements, activities)
    end
```