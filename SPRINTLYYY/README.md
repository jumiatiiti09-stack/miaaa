# Sprintly

Aplikasi web produktivitas belajar: catat tugas, fokus dengan timer, dan pantau kemajuan. Dibuat hanya dengan **HTML5, CSS3, dan Vanilla JavaScript** (tanpa framework). Data disimpan di `localStorage`.

**Kelompok:** 5<br>
**Anggota Kelompok:** *(Nurul Indah R. Masilih, Jumiati T. Iti, Gusti Randa Nurudja, Moh Ghatan)*<br>
**Mata kuliah:** Pemrograman Web Untuk Statistika



## 1. Deskripsi singkat
Sprintly membantu pelajar mengatur tugas dan waktu belajar. Pengguna mendaftar/masuk, menambah tugas dengan tenggat dan prioritas, menjalankan sesi fokus, lalu melihat statistik 7 hari. Tersedia mode terang/gelap dan tampilan responsif.

## 2. Wireframe dan tampilan akhir

### 2.1 Wireframe Figma (Desktop)
| Login | Dashboard | Tugas |
|:---:|:---:|:---:|
| ![Wireframe Login Desktop](assets/wf-login-desktop.png) | ![Wireframe Dashboard Desktop](assets/wf-dashboard-desktop.png) | ![Wireframe Tugas Desktop](assets/wf-tugas-desktop.png) |

| Fokus | Statistik | Pengaturan |
|:---:|:---:|:---:|
| ![Wireframe Fokus Desktop](assets/wf-fokus-desktop.png) | ![Wireframe Statistik Desktop](assets/wf-statistik-desktop.png) | ![Wireframe Pengaturan Desktop](assets/wf-pengaturan-desktop.png) |

### 2.2 Wireframe Figma (Mobile)
| Login | Dashboard | Tugas |
|:---:|:---:|:---:|
| ![Wireframe Login Mobile](assets/wf-login-mobile.png) | ![Wireframe Dashboard Mobile](assets/wf-dashboard-mobile.png) | ![Wireframe Tugas Mobile](assets/wf-tugas-mobile.png) |

| Fokus | Statistik | Pengaturan |
|:---:|:---:|:---:|
| ![Wireframe Fokus Mobile](assets/wf-fokus-mobile.png) | ![Wireframe Statistik Mobile](assets/wf-statistik-mobile.png) | ![Wireframe Pengaturan Mobile](assets/wf-pengaturan-mobile.png) |

### 2.3 Hasil akhir (Desktop)
| Login | Dashboard | Tugas |
|:---:|:---:|:---:|
| ![Login Desktop](assets/login-desktop.png) | ![Dashboard Desktop](assets/dashboard-desktop.png) | ![Tugas Desktop](assets/tugas-desktop.png) |

| Fokus | Statistik | Pengaturan |
|:---:|:---:|:---:|
| ![Fokus Desktop](assets/fokus-desktop.png) | ![Statistik Desktop](assets/statistik-desktop.png) | ![Pengaturan Desktop](assets/pengaturan-desktop.png) |

### 2.4 Hasil akhir (Mobile)
| Login | Dashboard | Tugas |
|:---:|:---:|:---:|
| ![Login Mobile](assets/login-mobile.png) | ![Dashboard Mobile](assets/dashboard-mobile.png) | ![Tugas Mobile](assets/tugas-mobile.png) |

| Fokus | Statistik | Pengaturan |
|:---:|:---:|:---:|
| ![Fokus Mobile](assets/fokus-mobile.png) | ![Statistik Mobile](assets/statistik-mobile.png) | ![Pengaturan Mobile](assets/pengaturan-mobile.png) |

## 3. Cara kerja fitur JavaScript
| Fitur | Cara kerja |
|---|---|
| **Login/daftar** | Form divalidasi (email, kata sandi min. 4 karakter, email unik). Akun disimpan di `localStorage`; sesi disimpan terpisah. Halaman aplikasi tanpa sesi diarahkan ke `login.html`. |
| **Menu navigasi** | `renderShell()` membuat sidebar, header, dan bottom-nav dari satu template, lalu menandai halaman aktif. |
| **Tugas (DOM dinamis)** | Tambah, hapus, tandai selesai, dan filter Semua/Aktif/Selesai. Daftar dirender ulang dari array `state.tasks` setiap ada perubahan, lalu disimpan ke `localStorage`. |
| **Validasi form tugas** | Judul wajib dan minimal 3 karakter, tenggat wajib diisi. Pesan error muncul di bawah form dan kolom ditandai merah. |
| **Timer fokus** | Hitung mundur dari jam sistem (akurat walau tab di latar belakang), bisa jeda/lanjut/atur ulang. Sesi fokus yang selesai dicatat ke `focusLog`. |
| **Statistik** | Total fokus, hari beruntun (streak), dan grafik batang 7 hari dihitung dari `focusLog`, bukan data tetap. |
| **Pengaturan** | Nama, durasi fokus/istirahat (dibatasi min/max), dan tema (terang/gelap/ikuti perangkat) disimpan di `localStorage`. |
| **Keamanan tampilan** | Teks dari pengguna di-escape (`escapeHTML`) sebelum dimasukkan ke HTML. |

## 4. Struktur folder
```
sprintly/
├── index.html          # Dashboard (halaman utama)
├── login.html
├── tugas.html
├── fokus.html
├── statistik.html
├── pengaturan.html
├── css/
│   └── style.css       # semua gaya, mode gelap, media query
├── js/
│   └── script.js       # logika, DOM, localStorage
└── assets/
    ├── avatar.svg                # logo/ikon lokal
    ├── wf-*.png                  # wireframe Figma (desktop dan mobile)
    └── *-desktop.png, *-mobile.png   # screenshot hasil akhir
```

## 5. Cara menjalankan
1. Buka folder di VS Code, klik kanan `login.html`, pilih **Open with Live Server**.
2. Daftar akun di tab **Daftar**, lalu masuk.

## Catatan
- Responsif untuk mobile (bottom-nav), tablet, dan desktop (sidebar) lewat media query.
- Ikon: Lucide v0.469.0 (CDN); font: Plus Jakarta Sans (Google Fonts). Butuh internet.
- Proyek belajar: kata sandi disimpan apa adanya di `localStorage` dan tombol Google hanya simulasi.