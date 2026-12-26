# Scope & Business Case — Scanner Dokumen

| Metadata | Keterangan |
|---|---|
| **Versi** | 1.5 |
| **Tanggal** | 2026-12-25 |
| **Status** | Approved |
| **Penulis** | Tim Produk |
| **Referensi** | [project-context.md](./project-context.md), [01-discovery.md](./01-discovery.md), [02-opportunity.md](./02-opportunity.md) |

---

## 1. TL;DR

Dokumen ini menetapkan batas waktu (*appetite*), kelayakan usaha (*Lean Canvas* ringkas), pemotongan cakupan MVP (**5 fitur *Must-Have***), penambahan kandidat pasca-MVP berupa **Tanda Tangan Visual dari Foto Kertas Putih** (v1.1 / Irisan 3), opsi *tech stack* Android (belum dikunci), serta uji ketahanan asumsi sebelum masuk ke penyusunan PRD. Dengan *appetite* **2 minggu pengerjaan belajar solo** untuk v1 (pendekatan *offline-first* tanpa *backend* dan tanpa iklan), v1 difokuskan penuh pada dua alur inti: **pemindaian berformat dokumen (*auto-crop* + filter kontras)** dan **pengelolaan dasar PDF (*merge* + hapus halaman)**. Seluruh fitur pelengkap (seperti konversi multi-format file, OCR, riwayat folder internal, tanda tangan digital kriptografis, dan *custom OpenCV pipeline*) dipotong dari v1 agar proyek selesai tepat waktu dan tidak berubah menjadi aplikasi *bloat* baru.

---

## 2. Appetite & Strategi Pemotongan (*Fixed Time, Variable Scope*)

Proyek ini bukan berburu skala komersial, melainkan mengejar **utilitas pribadi yang nyata** sekaligus **keberhasilan belajar membangun aplikasi *mobile* Android hingga tuntas**. Oleh karena itu, pendekatan yang dipakai adalah mematok batas usaha terlebih dahulu:

- **Appetite (Batas Waktu v1):** **2 minggu** (*small batch*, pengerjaan solo paruh waktu).
  - *Irisan 1 (Minggu 1):* Alur **Scan → Filter Dokumen → Simpan/Share PDF** (sudah menghasilkan aplikasi yang bisa langsung dipakai).
  - *Irisan 2 (Minggu 2):* Alur **Impor PDF → Hapus Halaman & Gabung PDF → Simpan/Share PDF**.
- **Circuit Breaker:** Jika dalam 2 minggu fitur v1 belum tuntas atau terhambat masalah teknis berat, **jangan diperpanjang otomatis** — pangkas cakupan ke *Irisan 1* saja untuk rilis v1, dan evaluasi ulang apakah *Irisan 2* perlu dikerjakan di siklus terpisah.
- **Prinsip Kualitas:** Potong **keluasan fitur (*breadth*)**, bukan **kualitas alur inti**. Lebih baik satu aplikasi kecil dengan 5 fitur inti yang mulus daripada 15 fitur setengah jadi.

---

## 3. Lean Canvas (Adaptasi Utilitas Pribadi & Proyek Belajar)

| Blok | Ringkasan |
|---|---|
| **1. Problem** | Aplikasi *scanner* gratis (CamScanner) penuh iklan *full-screen*, terasa berat (*bloated*), dan memberi *watermark*; *scanner* bawaan terasa kurang menonjolkan hasil warna "format dokumen"; pengelolaan PDF (*merge/delete*) harus pindah ke aplikasi/web lain. |
| **2. Customer Segments** | Pengguna Android pribadi yang sesekali mengurus dokumen administratif (sekunder: pengguna Android lain anti-iklan apabila suatu hari dipublikasikan `[ASUMSI]`). |
| **3. Unique Value Proposition** | Utilitas Android *offline-first* super ramping yang menggabungkan pemindaian berformat dokumen bersih dan *merge/delete* halaman PDF dalam satu tempat — nol iklan, nol *watermark*, nol akun. |
| **4. Solution** | (1) *Auto-crop* & filter peningkatan kontras dokumen menggunakan library siap pakai; (2) *Merge* PDF & hapus halaman PDF secara lokal; (3) Ekspor langsung ke penyimpanan lokal dan tombol *Share*. |
| **5. Channels** | Instalasi langsung (*sideload APK*) ke perangkat Android pribadi pada v1. *(Rilis Play Store/GitHub open-source hanya dievaluasi pasca-v1 apabila kualitas sudah terbukti layak.)* |
| **6. Value Return (Pengganti Revenue)** | Non-moneter: penghematan waktu & bebas frustrasi saat butuh *scan*/rapikan PDF, nol biaya langganan, plus peningkatan keterampilan pengembangan *mobile* Android dan 1 proyek portofolio fungsional. |
| **7. Cost Structure & Effort** | **Biaya uang:** Rp 0 (tanpa server, tanpa database *cloud*, tanpa API berbayar).<br>**Biaya waktu/effort:** ~2 minggu belajar & *build* solo, pengujian di perangkat pribadi, serta *maintenance* berkala minimal (update library bila versi Android naik).<br>**Risiko biaya tersembunyi:** Kurva belajar *camera/PDF library* dan kompatibilitas perangkat. |
| **8. Key Metrics** | (1) Aplikasi v1 terpasang dan dipakai menggantikan CamScanner pada minimal 3 kejadian nyata pertama; (2) Waktu alur inti (*buka → hasil PDF siap kirim*) **< 60 detik**; (3) **0 iklan**, **0 *watermark***, **0 *crash*** pada dokumen uji standar (1–20 halaman). |
| **9. Unfair Advantage** | Belum ada keunggulan kompetitif pasar yang kuat (`[ASUMSI]`) — keunggulan utamanya bersifat pribadi: disesuaikan 100% dengan preferensi alur pengguna sendiri tanpa dorongan monetisasi iklan. |

### Evaluasi Kelayakan (Go / Viability Check)
- Secara komersial, proyek ini **tidak** layak didanai sebagai bisnis berbayar (skor validasi masalah 36 pada [01-discovery.md](./01-discovery.md)).
- Secara **utilitas pribadi & pembelajaran**, rasio *cost-benefit* **sehat**: biaya finansial Rp 0, risiko operasional minimal (*offline-first*), dan cakupan v1 cukup ringkas untuk diselesaikan dalam 2 minggu.

---

## 4. Matriks Evaluasi Praktikal Fitur (Pola Pikir RICE Kualitatif)

Penilaian dilakukan secara kualitatif tanpa perkalian skor numerik, dengan membandingkan setiap kandidat terhadap *baseline* (**tidak punya fitur tersebut**).

| Fitur Kandidat | Reach (Jangkauan Kebutuhan) | Impact (Dampak Nyata) | Confidence (Keyakinan Bukti) | Effort & Risiko Teknis | Keputusan Scope |
|---|---|---|---|---|---|
| **1. Scan Dokumen & Auto-Crop (Multi-halaman + Rotasi Dasar)** | Tinggi (dibutuhkan di setiap sesi *scan*) | Tinggi (inti pengganti CamScanner) | Tinggi (masalah terkonfirmasi) | Sedang (bila memakai library/API siap pakai, rendah–sedang) | **Must (v1)** |
| **2. Filter "Format Dokumen" (Original / Auto-Enhance / Grayscale / B&W)** | Tinggi (alasan utama tidak puas dengan foto biasa) | Tinggi (pembeda kualitas dokumen siap kirim) | Sedang (`[ASUMSI]` perlu uji kualitas filter bawaan vs *Magic Color*) | Sedang (rendah via API bawaan; tinggi jika *custom* OpenCV) | **Must (v1)** |
| **3. Gabung PDF (*Merge* dari lokal / hasil scan)** | Sedang–Tinggi (kebutuhan utama kedua pengguna) | Tinggi (menghilangkan kebutuhan pindah ke app/web PDF lain) | Tinggi (dinyatakan langsung sebagai kebutuhan inti) | Sedang (perlu library manipulasi PDF stabil & batas ukuran aman) | **Must (v1)** |
| **4. Hapus Halaman PDF (*Thumbnail* + Delete)** | Sedang–Tinggi (sering dipakai bersama *merge*) | Tinggi (merapikan berkas tanpa membuka alat eksternal) | Tinggi (dinyatakan langsung sebagai kebutuhan inti) | Sedang (manajemen memori *rendering* thumbnail PDF) | **Must (v1)** |
| **5. Ekspor Lokal Tanpa Watermark & Tombol *Share* Instan** | Tinggi (akhir dari setiap alur kerja) | Tinggi (memastikan hasil langsung siap kirim ke WA/email) | Tinggi (kebutuhan dasar utilitas) | Rendah (memakai Android *Storage Access Framework* & *Share Intent*) | **Must (v1)** |
| **6. *Reorder* Halaman (Drag & Drop)** | Sedang (berguna saat halaman terbalik) | Sedang (memperhalus UX *merge/delete*, bukan pemblokir) | Sedang | Sedang (interaksi gesture daftar grid) | **Should (v1.1)** |
| **7. *Share-to-App* (Android Intent dari WA/File Manager)** | Sedang (mempercepat saat menerima PDF dari chat) | Sedang (menghemat beberapa ketukan) | Sedang (`[ASUMSI]`) | Rendah–Sedang (konfigurasi *intent filter*) | **Should (v1.1)** |
| **8. Kompresi Ukuran File PDF Sederhana (slider/preset)** | Sedang (`[ASUMSI]` kadang form punya batas 1–2 MB) | Sedang | Rendah (belum muncul sebagai *pain* langsung) | Sedang | **Could (v1.1+)** |
| **9. Penamaan File Cepat & Tab Riwayat Lokal Ringan (`expo-sqlite`)** | Tinggi (pengguna bisa langsung membuka/membagikan ulang PDF yang pernah diproses di Scanin) | Sedang–Tinggi (menghindari bolak-balik ke File Manager) | Tinggi (diminta langsung sebagai tab ke-2 di navigasi bawah) | Rendah–Sedang (`expo-sqlite` bawaan resmi Expo, *offline*, ±0.5–1 hari kerja) | **Must (v1)** |
| **10. Konversi Multi-Format (Word/Excel/PPT ↔ PDF)** | Rendah–Sedang (belum ada kebutuhan spesifik) | Rendah–Sedang | Rendah (`[ASUMSI]` ide masa depan) | **Sangat Tinggi** (butuh *engine* besar/server, bikin aplikasi berat) | **Won't (Out of MVP)** |
| **11. Pipeline Image Processing *Custom* (OpenCV Penuh)** | Tinggi | Sedang (selisih tipis vs API modern) | Rendah (belum terbukti perlu) | **Sangat Tinggi** (APK bengkak, *tuning* pencahayaan rumit) | **Won't (Out of MVP)** |
| **12. Tanda Tangan Visual dari Foto Kertas Putih** (*crop* → hapus latar putih jadi PNG transparan → tempel & *resize* → *flatten* ke PDF) | Sedang (berguna untuk berkas administratif & formulir) | Sedang–Tinggi (menghilangkan kebutuhan edit TTD di aplikasi lain) | Sedang (`[ASUMSI]` frekuensi & kebutuhan nyata pasca-v1) | Sedang–Tinggi (butuh *threshold* latar, *mapping* koordinat layar↔PDF, dan *flatten* akurat; estimasi +1 minggu) | **Should (v1.1 — Irisan 3)** |
| **13. OCR (Ekstraksi Teks), Tanda Tangan Digital Kriptografis/Sertifikat, Akun/Cloud Sync** | Rendah (tidak diminta) | Rendah (berisiko meniru *bloat* CamScanner) | Tinggi (sengaja dihindari) | Tinggi | **Won't (Out of MVP)** |
| **14. Halaman *Settings* Kompleks, Tema Multi-Opsi, *Analytics*** | Rendah | Rendah | Tinggi (membuang waktu belajar) | Rendah–Sedang (menambah *surface* tanpa nilai inti) | **Won't (Out of MVP)** |

---

## 5. Ringkasan Cakupan MVP (MoSCoW)

### Must Have (v1 — Maksimal 5 Fitur Inti)
1. **Scan Dokumen & Auto-Crop:** Pengambilan foto dokumen multi-halaman dengan deteksi tepi otomatis, koreksi perspektif (*crop*), dan rotasi dasar.
2. **Filter "Format Dokumen":** Pilihan filter minimal (*Original*, *Auto-Enhance*, *Grayscale*, *Black & White*) untuk menghasilkan latar kertas bersih dan teks mudah dibaca.
3. **Gabung PDF (*Merge*):** Memilih 2 atau lebih file PDF lokal (dan/atau langsung dari hasil *scan*) lalu menggabungkannya menjadi satu dokumen PDF baru.
4. **Hapus Halaman PDF:** Menampilkan pratinjau halaman dalam bentuk *thumbnail*, memilih halaman yang tidak diperlukan, menghapusnya, dan menyimpan versi baru tanpa merusak file asli.
5. **Simpan Lokal, *Share* Instan & Tab Riwayat Ringan (`expo-sqlite`):** Menyimpan output PDF ke penyimpanan perangkat tanpa *watermark*, tanpa iklan, tanpa akun, menyediakan tombol *Share* langsung, serta mencatat metadata file hasil proses (`Scan`, `Gabung`, `Hapus`) di tab **`Riwayat`** agar mudah dibagikan ulang atau dihapus.

### Should Have (v1.1 — Pasca v1 Jalan Stabil)
- **Tanda Tangan Visual dari Foto Kertas Putih (Irisan 3, estimasi siklus +1 minggu):** Memotret atau memilih gambar tanda tangan di atas kertas putih bersih → *crop* area tanda tangan → penghapusan latar putih sederhana (*luminance threshold*) menjadi PNG transparan → menempatkan, menggeser, dan mengubah ukuran (*resize*) di halaman PDF → *flatten* ke berkas PDF baru. *(Bukan tanda tangan digital kriptografis/sertifikat.)*
- Pengaturan urutan halaman (*drag-and-drop reorder*) sebelum menyimpan hasil *merge/delete*.
- *Share-to-App* (*Android Intent*) agar file PDF dari WhatsApp/File Manager bisa langsung dibuka di mode *merge/delete*.
- Preset filter tambahan jika hasil *Auto-Enhance* bawaan dirasa masih kurang tajam setelah pemakaian nyata.

### Could Have (Eksplorasi Lanjutan)
- Opsi kompresi kualitas/ukuran PDF (*Kecil / Sedang / Tinggi*).
- Penyesuaian manual *brightness/contrast*.

### Won't Have (Dipotong Tegas dari v1)
- Konversi berbagai format dokumen (Word, Excel, PPT ↔ PDF).
- *Custom* OpenCV *pipeline* dari nol sebelum ada bukti bahwa API/library siap pakai gagal.
- OCR (*text recognition*), **tanda tangan digital kriptografis/sertifikat elektronik**, *watermark custom*, proteksi *password* PDF.
- Backend, *login*/akun pengguna, *cloud sync*, *analytics*/SDK pelacak, iklan dalam bentuk apa pun.
- Dukungan iOS dan rilis publik Play Store pada siklus awal.

> **Batasan *Edge Case* yang Sengaja Diterima di v1:** Ukuran maksimal dokumen yang dijamin lancar ditetapkan hingga **30 halaman** atau **±25 MB per file PDF** `[ASUMSI]`; file terenkripsi/*password-protected* cukup menampilkan pesan error ramah tanpa mendukung dekripsi.

---

## 6. Keputusan *Tech Stack* Android

| Komponen | Keputusan / Status | Alasan Utama |
|---|---|---|
| **Framework Mobile** | **Expo (React Native + TypeScript) + EAS Build** *(Dikunci)* | Mendukung *build* APK di *cloud* (**EAS Build**, kuota gratis 15 build Android/bulan) sehingga **tidak perlu menginstal Android Studio** yang berat di laptop lokal. Setelah *dev build* (`expo-dev-client`) terpasang sekali di HP, perubahan UI & logika berjalan lewat *hot-reload*. |
| **Engine Scan & Filter** | `react-native-document-scanner-plugin` (Google ML Kit Document Scanner) + `expo-dev-client` | Gratis, memanfaatkan deteksi tepi & filter bawaan Google Play Services. Wajib memakai *development build* (tidak berjalan di Expo Go standar). |
| **Engine PDF (Merge / Delete / Stamp v1.1)** | `pdf-lib` (pure JS, MIT, *offline*) + `expo-file-system` + `expo-document-picker` + `expo-sharing` | Berjalan 100% lokal tanpa server dan tanpa biaya lisensi SDK komersial. Tetap dibatasi aman hingga 30 halaman / ±25 MB per file. |
| **Thumbnail Halaman PDF** | `react-native-pdf-thumbnail` (native `PdfRenderer` Android) | Ringan untuk menampilkan pratinjau grid halaman saat memilih halaman yang akan dihapus. |
| **Library UI** | **NativeWind (Tailwind CSS) + gluestack-ui** *(Dikunci)* | Konsisten dengan pola *utility-first* Tailwind sekaligus menyediakan komponen aksesibel siap pakai (`Button`, `Card`, `Modal`, `Actionsheet`, `Progress`, `Toast`) ala `shadcn/ui` tanpa menulis komponen dasar dari nol. |
| **Penyimpanan Lokal / DB** | **v1: `expo-file-system` + `expo-sqlite` lokal** *(khusus metadata tab `Riwayat`)*; **Turso diparkir di luar MVP / v2+** | Aplikasi tetap 100% *offline-first* tanpa akun; `expo-sqlite` merupakan paket resmi bawaan Expo yang sangat ringan untuk menyimpan metadata daftar `Riwayat`, sementara *cloud sync* (Turso) tetap ditunda hingga ada kebutuhan lintas perangkat. |

> **Opsi yang Ditolak:**
> - **Native Android (Kotlin + Jetpack Compose):** Ditolak karena kendala spesifikasi/bobot perangkat lokal (pengembang menghindari instalasi Android Studio).
> - **Flutter (Dart):** Ditolak karena umumnya tetap membutuhkan Android SDK/JDK/Gradle lokal (atau konfigurasi CI *cloud* manual) serta ekosistem manipulasi PDF *open-source* lebih terbatas dibanding `pdf-lib`.

---

## 7. Stress-Test Asumsi Kritis (Red-Team)

Berikut 4 asumsi penopang utama (*load-bearing claims*) beserta kondisi kegagalannya:

1. **Klaim: API/library *document scanner* siap pakai sudah cukup memuaskan ekspektasi "format dokumen" pengguna.**
   - *Steelman:* Google ML Kit Document Scanner merupakan *engine* yang sama di balik Google Drive dan Pixel Camera — memiliki *auto-crop*, *shadow removal*, *grayscale*, dan *auto-enhance* tanpa harus menulis kode *image processing* rumit.
   - ***Fails if:*** Saat diuji pada 5 dokumen nyata pribadi, hasil *auto-enhance*-nya masih tampak kusam/abu-abu dibanding *Magic Color* CamScanner sehingga pengguna tetap kembali membuka CamScanner.
   - *Bukti yang perlu diambil:* Uji banding langsung 5 dokumen nyata dengan Google Drive / FairScan (20 menit).
   - *Kriteria Kill / Pivot:* Jika ≥ 2 dari 5 dokumen dinilai tidak layak kirim, tambahkan **preset kontras/white-balance lokal ringan** di atas hasil *crop* (atau sisipkan penyesuaian *threshold* sederhana) alih-alih mengandalkan *auto-enhance* polos.

2. **Klaim: Lima fitur *Must-Have* (*scan* + filter + *merge* + *delete* + *share*) selesai dalam *appetite* 2 minggu belajar solo.**
   - *Steelman:* Dengan memakai library siap pakai (bukan bikin *engine* sendiri) dan tanpa *backend/login*, kode inti cukup kecil.
   - ***Fails if:*** Hingga akhir Minggu 1 alur *Irisan 1* (*scan* → PDF → *share*) belum bisa dijalankan di HP pribadi akibat hambatan *setup* IDE/Gradle, *permission*, atau konflik versi library.
   - *Bukti yang perlu diambil:* Target *checkpoint* akhir Minggu 1 (APK *Irisan 1* terpasang dan berjalan di perangkat fisik).
   - *Kriteria Kill / Pivot:* Aktifkan *Circuit Breaker* — bekukan *Irisan 2* (*merge/delete* PDF) sebagai proyek lanjutan v1.1 dan selesaikan kualitas *Irisan 1* sampai tuntas.

3. **Klaim: Manipulasi PDF lokal (buka, tampilkan *thumbnail*, *merge*, hapus halaman) aman dari *crash Out-Of-Memory* (OOM) di perangkat Android.**
   - *Steelman:* Library PDF standar sanggup merender dan menyalin halaman PDF secara bertahap untuk dokumen administratif kecil (1–20 halaman).
   - ***Fails if:*** Aplikasi mengalami *crash* atau macet saat menggabungkan 2 PDF besar (> 15–20 halaman bergambar) karena *bitmap thumbnail* tidak di-*recycle* atau dimuat bersamaan ke memori.
   - *Bukti yang perlu diambil:* Uji beban awal dengan 2 PDF berjumlah total 30 halaman saat pengembangan *Irisan 2*.
   - *Kriteria Kill / Pivot:* Batasi ukuran input v1 secara eksplisit, gunakan *lazy loading* thumbnail resolusi rendah, dan jalankan pemrosesan *merge* di *background thread*.

4. **Klaim: Aplikasi tetap terasa lebih ringan dan cepat dibandingkan alternatif tanpa iklan yang sudah ada.**
   - *Steelman:* Tanpa SDK iklan, tanpa *cloud*, tanpa fitur tambahan, waktu buka aplikasi seharusnya instan dan ukuran APK kecil.
   - ***Fails if:*** Library PDF/ML yang dipilih justru membuat ukuran APK membengkak (> 80–100 MB) atau *cold start* lebih lambat daripada FairScan/Google Drive.
   - *Bukti yang perlu diambil:* Ukur ukuran *release build* APK dan waktu dari klik ikon hingga layar siap di HP pribadi.
   - *Kriteria Kill / Pivot:* Ganti dependensi berat (misal hindari *bundle* OpenCV/model statis besar) dengan API sistem perangkat yang ringan.

### Hal yang Sudah Kuat
- Keputusan **tidak memasukkan konversi multi-format file** dan **tanpa *backend*/akun** di v1 sangat tepat dan melindungi tujuan belajar serta bobot aplikasi.
- Pemisahan *Irisan 1* dan *Irisan 2* memberi titik berhenti aman sehingga risiko proyek mangkrak menurun drastis.

### Celah Penilaian yang Belum Terjawab
- `[PERTANYAAN]` Pilihan *tech stack* final (Kotlin + Jetpack Compose vs Flutter).
- `[PERTANYAAN]` Hasil uji cepat kualitas *auto-enhance* pada dokumen nyata pribadi (apakah cukup pakai *engine* standar atau butuh *tuning* filter kontras tambahan).

---

## 8. Out of Scope

- Penulisan spesifikasi teknis mendalam, diagram UML/ERD, *contract* API, dan kode aplikasi.
- Perancangan visual/UI detail (warna, tipografi, tata letak layar).
- Perhitungan ukuran pasar (TAM/SAM/SOM) dan strategi monetisasi/pemasaran publik.
- Fitur konversi multi-format file, OCR, tanda tangan digital kriptografis, *cloud sync*, akun, dan dukungan iOS.

---

## 9. Changelog

| Versi | Tanggal | Perubahan | Alasan |
|---|---|---|---|
| 1.0 | 2026-12-25 | Draf awal cakupan MVP v1 (5 *Must-Have*), *Lean Canvas*, opsi *tech stack*, dan *stress-test* asumsi. | Penetapan batas usaha (*appetite* 2 minggu) sebelum perancangan PRD. |
| 1.1 | 2026-12-25 | Memindahkan **Tanda Tangan Visual dari Foto Kertas Putih** ke kategori `Should` (v1.1 / Irisan 3, estimasi +1 minggu); memperjelas pemisahan dengan tanda tangan digital kriptografis yang tetap berada di `Won't Have`. | Mengakomodasi kebutuhan penandatanganan berkas administratif tanpa mengganggu *appetite* 2 minggu dan batas 5 *Must-Have* pada v1. |
| 1.2 | 2026-12-25 | Mengunci keputusan *tech stack* utama ke **Expo (React Native + TypeScript) + EAS Build** beserta daftar library inti (*scan*, *PDF*, *thumbnail*). Status dokumen dinaikkan ke `Approved`. | Menghindari instalasi Android Studio lokal yang berat sekaligus memastikan seluruh kebutuhan *scan* dan PDF tersedia gratis dan *offline*. |
| 1.3 | 2026-12-25 | Mengunci **NativeWind (Tailwind CSS)** sebagai *styling/UI engine* (didampingi komponen siap pakai ringan) dan mencatat keputusan penyimpanan v1 tanpa DB (`expo-file-system`), dengan `expo-sqlite` opsional di v1.1 dan **Turso** ditunda. | Menjaga kesederhanaan arsitektur *offline-first* serta mencegah *over-engineering* sebelum ada kebutuhan sinkronisasi *cloud*. |
| 1.4 | 2026-12-25 | Mengunci **gluestack-ui** sebagai library komponen pendamping **NativeWind** (menolak Tamagui). Mempertegas pencatatan **Turso** sebagai rencana luar MVP (`v2+`). | Setup lebih ringan untuk aplikasi Android-only dengan *appetite* 2 minggu tanpa membuang waktu konfigurasi *compiler* universal web/native. |
| 1.5 | 2026-12-25 | Memindahkan **Tab `Riwayat` lokal ringan** (metadata file hasil proses via `expo-sqlite` *offline*) ke dalam MVP v1 sebagai tab navigasi ke-2 bersama **`Beranda`**. **Turso** tetap di luar MVP (`v2+`). | Memudahkan akses dan *share* ulang berkas yang pernah dibuat tanpa bolak-balik File Manager dengan tambahan *effort* minimal (±0,5–1 hari). |
