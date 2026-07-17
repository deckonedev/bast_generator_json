<div align="center">
  <img src="public/logo.png" alt="Logo SMAN 1 Purbolinggo / BAST Pro" width="100">
  <h1>Lampiran BAST Generator (BAST Pro)</h1>
  <p><strong>Aplikasi Web Modern Manajemen, Pembuatan, dan Pencetakan Dokumen Lampiran Berita Acara Serah Terima (BAST) Barang dengan Fitur Lampiran Foto Digital & Tanda Tangan</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
    <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js">
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
    <img src="https://img.shields.io/badge/Vanilla_CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
    <img src="https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  </p>
</div>

---

## 📖 Tentang Proyek

**Lampiran BAST Generator (BAST Pro)** adalah aplikasi berbasis web yang dirancang untuk memudahkan instansi, sekolah (khususnya **SMAN 1 Purbolinggo**), maupun organisasi dalam mengelola, mencatat, dan mencetak dokumen **Lampiran Berita Acara Serah Terima (BAST) Barang**.

Aplikasi ini menggabungkan antarmuka modern bertema *Glassmorphism* dengan kepraktisan *Single Page Application (SPA)* serta backend **Node.js** ringan yang menyimpan data secara aman dalam format *file-based JSON*.

---

## ✨ Fitur Unggulan

### 🎨 1. Antarmuka Modern & Responsif (UI/UX)
- **Glassmorphism Design**: Tampilan bersih, bergaya transparan elegan dengan gradien modern.
- **Dark & Light Mode**: Dukungan perpindahan tema gelap dan terang dengan sekali klik.
- **Collapsible Sidebar**: Panel navigasi kiri dapat disembunyikan (*Hide*) dan ditampilkan (*Show*) dengan animasi halus serta ikon interaktif (`panel-left-close` / `panel-left-open`).
- **Zero Build Step**: Frontend murni tanpa ketergantungan kompilasi (*No Webpack/Vite lock*), cepat dimuat dan mudah dimodifikasi.

### 📊 2. Dashboard Overview & Manajemen Dokumen
- **Statistik Real-Time**: Menampilkan ringkasan jumlah dokumen, total item barang, dan total lampiran foto yang tersimpan.
- **Aksi Cepat**: Lihat & Cetak, Edit, atau Hapus dokumen secara langsung dari daftar dokumen terbaru.

### 📦 3. Input Barang Dinamis & Multi-Foto Resolusi Tinggi
- **Item Tanpa Batas**: Tambahkan atau hapus baris barang/spesifikasi secara dinamis sesuai kebutuhan.
- **Lampiran Foto Digital**: Setiap barang mendukung banyak lampiran foto (*Multi-Photo Attachment*).
- **Sistem Upload File Standar**: Gambar diunggah dan disimpan langsung ke dalam folder `public/uploads` di server menggunakan `multer`, menjaga ukuran database `.json` tetap ringan dan proses aplikasi jauh lebih cepat dibandingkan metode Base64.
- **Fitur Default Photo**: Menyediakan opsi "Belum ada foto (Gunakan Default)" yang secara otomatis mengisi kolom gambar dengan foto default (ukurannya otomatis disesuaikan secara proporsional menjadi 100x100 pada saat cetak).

### ✍️ 4. Fleksibilitas Format Dokumen (Kop & Tanda Tangan)
- **Kontrol Bagian Dokumen**:
  - **Bagian I (Kop / Header Dokumen)**: Dapat diaktifkan atau dinonaktifkan sesuai kebutuhan saat pencetakan.
  - **Bagian II (Format TTD Akhir Dokumen)**: Dapat dicentang atau dihilangkan centang.
- **Adaptasi Otomatis Tabel Metadata**: Jika Bagian II (TTD) dinonaktifkan, baris identitas **Pihak Pertama (Penyerah)** dan **Pihak Kedua (Penerima)** pada tabel atas dokumen juga akan otomatis disembunyikan.
- **Posisi Tanggal Resmi**: Tanggal serah terima ditempatkan rapi di bawah baris Keterangan pada tabel metadata dengan **format tanggal bahasa Indonesia** (*contoh: 16 Juli 2026*).
- **Kolom TTD Kustom**: Atur judul kolom, sub-judul (*Yang Menyerahkan/Yang Menerima*), jabatan multi-baris, nama terang, NIP/ID, serta lampiran foto TTD digital / stempel instansi.

### 🖨️ 5. Pencetakan & Ekspor PDF Resmi (Print-Ready)
- **Print Stylesheet Teroptimasi**: Layout cetak yang disesuaikan standar dokumen resmi instansi. Lebar tabel telah disesuaikan agar tidak melampaui batas halaman.
- **Smart Photo Layout**: Deteksi rasio otomatis (*Portrait*, *Landscape*, atau *Square*) agar grid foto di dalam tabel tetap rapi, proporsional, dan tidak terpotong saat dicetak atau diubah menjadi PDF. *Layout terbaru memungkinkan pencetakan hingga 3 item barang (lengkap dengan foto) dalam satu halaman A4 sehingga lebih hemat kertas.*

### 💾 6. Penyimpanan Lokal & Backup/Restore JSON
- **Penyimpanan Lokal (`database.json`)**: Seluruh data BAST tersimpan aman dalam bentuk JSON ringan.
- **Backup Data**: Unduh salinan lengkap database dalam format `.json` hanya dengan satu klik.
- **Restore Data**: Pulihkan atau pindahkan data dari file backup JSON dengan mudah melalui panel navigasi.

---

## 📂 Struktur Direktori

```text
Lampiran-BAST-Generator/
├── data/
│   └── database.json          # Database penyimpan seluruh dokumen BAST
├── public/
│   ├── css/
│   │   └── style.css          # Styling lengkap (Glassmorphism, Dark/Light, Print)
│   ├── js/
│   │   └── app.js             # Logika utama frontend (Routing SPA, Form, Print preview)
│   ├── uploads/               # Direktori penyimpanan file foto yang diunggah
│   ├── index.html             # Antarmuka Single Page Application
│   └── logo.png               # Logo resmi instansi (SMAN 1 Purbolinggo)
├── package.json               # Konfigurasi proyek & dependensi Node.js
├── server.js                  # Backend REST API Node.js + Express (Limit 500 MB)
└── README.md                  # Dokumentasi resmi proyek
```

---

## 🚀 Panduan Instalasi & Menjalankan Aplikasi

### Persyaratan Sistem
Pastikan komputer Anda telah terinstal:
- **Node.js** (Versi 14.0.0 atau yang lebih baru)
- **NPM** (Node Package Manager)

### Langkah-Langkah

1. **Clone Repositori dari GitHub**
   ```bash
   git clone https://github.com/username-anda/Lampiran-BAST-Generator.git
   cd Lampiran-BAST-Generator
   ```

2. **Install Dependensi**
   Jalankan perintah berikut untuk menginstal dependensi server (`express` & `cors`):
   ```bash
   npm install
   ```

3. **Jalankan Server**
   Anda dapat menjalankan server dalam mode development:
   ```bash
   npm run dev
   ```
   Atau menggunakan perintah standar:
   ```bash
   npm start
   ```

4. **Buka Aplikasi di Browser**
   Buka peramban web (*Chrome / Firefox / Edge*) dan kunjungi alamat:
   ```text
   http://localhost:3000
   ```

---

## 📡 Daftar Endpoints REST API

| Metode | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/bast` | Mengambil seluruh daftar dokumen BAST |
| `GET` | `/api/bast/:id` | Mengambil detail dokumen berdasarkan ID |
| `POST` | `/api/bast` | Menyimpan dokumen BAST baru |
| `PUT` | `/api/bast/:id` | Memperbarui dokumen BAST yang sudah ada |
| `DELETE` | `/api/bast/:id` | Menghapus dokumen BAST berdasarkan ID |
| `GET` | `/api/backup` | Mengunduh file backup database JSON |
| `POST` | `/api/restore` | Memulihkan database dari file JSON backup |

---

## 🛠️ Pengaturan Teknis Penting

### Batas Ukuran Payload (Express Limit)
Pada file [server.js](file:///d:/Tools/Lampiran-BAST-Generator/server.js), middleware dikonfigurasi hingga batas **500 MB** untuk mendukung konversi foto *Base64*:
```javascript
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));
```

---

## 🤝 Kontribusi & Lisensi

Proyek ini dikembangkan untuk kebutuhan administrasi dan manajemen serah terima barang instansi/sekolah agar lebih modern, cepat, dan teratur.
Jika ada saran pengembangan atau laporan masalah, silakan buat *Issue* atau *Pull Request* di repositori ini.

---
<div align="center">
  <p><small>&copy; 2026 Lampiran BAST Generator &bull; Built with ❤️ using Node.js & Vanilla JS</small></p>
</div>
