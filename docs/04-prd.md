# Product Requirements Document (PRD) — Scanin

| Metadata | Keterangan |
|---|---|
| **Versi** | 1.2 |
| **Tanggal** | 2026-12-25 |
| **Status** | Approved |
| **Penulis** | Tim Produk |
| **Referensi** | [project-context.md](./project-context.md), [01-discovery.md](./01-discovery.md), [02-opportunity.md](./02-opportunity.md), [03-scope.md](./03-scope.md) |

---

## TL;DR

Dokumen ini mendefinisikan kebutuhan produk untuk **Scanin** v1: aplikasi Android **offline-first, ringan, dan bebas iklan** untuk memindai dokumen fisik menjadi berkas berformat dokumen yang bersih serta merapikan PDF (**gabung** dan **hapus halaman**) dalam satu alur cepat. Solusi ini dibangun sebagai utilitas pribadi sekaligus proyek belajar pengembangan aplikasi *mobile* dalam batas waktu (*appetite*) **2 minggu** menggunakan pendekatan *file system* lokal tanpa database *cloud*, tanpa akun, dan tanpa *watermark*. Fitur **Tanda Tangan Visual dari Foto Kertas Putih** dicatat sebagai rencana v1.1 (*Irisan 3*), sedangkan konversi multi-format file dan **Turso** diparkir di luar MVP. Keputusan yang dibutuhkan: persetujuan seluruh kebutuhan fungsional (FR-01 s.d. FR-08) sebelum masuk ke perancangan desain dan spesifikasi teknis.

---

## 1. Problem Statement & JTBD Context

Pengguna Android yang sewaktu-waktu perlu mendigitalisasi dokumen fisik dan merapikan file PDF menghadapi tiga gesekan utama:
1. **Gangguan iklan dan beban aplikasi:** Aplikasi pemindai populer (seperti CamScanner) menyisipkan iklan penuh layar, layar promosi langganan, *watermark* pada versi gratis, dan fitur berlebih yang membuat pengalaman terasa berat saat sedang butuh cepat.
2. **Persepsi kualitas "format dokumen":** Fitur *scan* bawaan tertentu (misal Google Drive) dirasakan belum menonjolkan tampilan kertas putih dan teks kontras tinggi layaknya hasil *Magic Color* CamScanner, sementara Microsoft Lens telah resmi dihentikan per Maret 2026.
3. **Alur terpisah untuk PDF:** Kebutuhan sederhana seperti menggabungkan beberapa file PDF atau menghapus halaman yang salah memaksa pengguna berpindah ke aplikasi atau layanan web lain yang juga memiliki iklan atau batas penggunaan.

```text
Core Job (Job Story):
When saya sewaktu-waktu perlu memindai dokumen fisik atau merapikan berkas PDF di Android,
I want to menghasilkan pindaian berformat dokumen bersih serta menggabung/menghapus halaman PDF dalam satu aplikasi lokal tanpa iklan,
So I can segera memperoleh file PDF siap kirim tanpa membuang waktu dan sekaligus menuntaskan pembelajaran pengembangan aplikasi mobile.
```

> **Catatan Bukti:** Keluhan iklan, *bloat*, dan *watermark* pada CamScanner/iLovePDF terkonfirmasi oleh ulasan publik pada [01-discovery.md](./01-discovery.md). Namun, bukti primer masih berasal dari 1 pengguna pribadi (`n = 1`), sehingga proyek diposisikan sebagai **utilitas pribadi & sarana belajar** — bukan produk komersial.

---

## 2. Goals

- Menggantikan pemakaian CamScanner dan utilitas PDF eksternal pada minimal **3 kejadian penggunaan nyata** di perangkat Android pribadi pasca-rilis v1.
- Menyelesaikan alur inti (*buka aplikasi → scan/rapikan PDF → file siap dibagikan*) dalam waktu **< 60 detik** untuk dokumen standar (1–5 halaman), dengan **0 iklan** dan **0 *watermark***.
- Menghasilkan hasil pindaian yang jernih (latar kertas bersih dan teks terbaca jelas) serta PDF hasil *merge/delete* yang valid dan tidak merusak file sumber asli.
- Menuntaskan rilis **v1** dalam *appetite* **2 minggu** (Irisan 1: *Scan* di Minggu 1; Irisan 2: *Merge & Delete PDF* di Minggu 2) hingga terpasang dan berjalan stabil di perangkat Android fisik tanpa instalasi Android Studio lokal.

---

## 3. Target Users & Value Proposition

### Pengguna Utama: Pengguna Android Pribadi (Utilitas Cepat & Pengembang Solo)

- **Deskripsi:** Pemilik perangkat Android yang sesekali mengurus berkas administratif, formulir, catatan, atau struk dalam bentuk PDF, sekaligus sedang belajar membangun aplikasi *mobile* secara mandiri.
- **Kebutuhan:** Alat ringkas yang langsung siap dipakai tanpa iklan, tanpa *login*, dapat memutihkan/menajamkan hasil pindaian dokumen, serta mampu menggabungkan dan menghapus halaman PDF secara lokal.
- **Konteks:** Digunakan secara insidental/tidak rutin (diasumsikan bulanan atau saat ada keperluan mendadak `[ASUMSI]`), sering kali pada kondisi ingin segera membagikan dokumen melalui aplikasi pesan atau email.

### Value Proposition Bridge (6-Part JTBD)

| Komponen | Ringkasan |
|---|---|
| **Who** | Pengguna Android pribadi yang sesekali memindai dokumen dan merapikan PDF. |
| **Why** | Ingin berkas PDF bersih, rapi, dan siap kirim tanpa iklan, *watermark*, atau berpindah aplikasi. |
| **What Before** | Menggunakan CamScanner (iklan *full-screen*, berat, *watermark*) dan alat PDF terpisah untuk *merge/delete* `[ASUMSI]`. |
| **How** | Utilitas Android *offline-first* minimalis dengan dua alur utama: pemindaian berfilter dokumen (*FR-02 s.d. FR-04*) dan editor *merge/delete* halaman PDF lokal (*FR-05 s.d. FR-07*), ditutup dengan ekspor/*share* instan (*FR-08*). |
| **What After** | Dokumen siap kirim dalam < 60 detik, 0 iklan, 0 *watermark*, dan satu proyek *mobile* fungsional terpasang di perangkat pribadi. |
| **Alternatives** | Kombinasi aplikasi gratis tanpa iklan (FairScan / OSS Document Scanner + PDFgear) atau CamScanner. Nilai tambah proyek ini: satu aplikasi ultra-ramping sesuai alur pribadi sekaligus media belajar *mobile* end-to-end. |

---

## 4. User Stories

- **US-01 (Akses Cepat):** Sebagai pengguna, saya ingin melihat dua aksi utama (*Scan Dokumen* dan *Kelola PDF*) begitu membuka aplikasi, agar saya bisa langsung memulai tugas tanpa melewati iklan atau menu yang penuh.
- **US-02 (Scan & Auto-Crop):** Sebagai pengguna, saya ingin memindai satu atau beberapa halaman dokumen fisik sekaligus dengan deteksi tepi otomatis dan rotasi dasar, agar hasil dokumen tampak lurus dan tidak perlu dipotong manual satu per satu.
- **US-03 (Filter Format Dokumen):** Sebagai pengguna, saya ingin memilih tampilan filter dokumen (*Original*, *Auto-Enhance*, *Grayscale*, *Black & White*), agar hasil pindaian tampak bersih seperti kertas ter-scan dan teksnya mudah dibaca.
- **US-04 (Gabung PDF):** Sebagai pengguna, saya ingin menggabungkan dua atau lebih file PDF lokal dari penyimpanan HP menjadi satu file PDF baru, agar seluruh lampiran berada dalam satu berkas tanpa memakai situs beriklan.
- **US-05 (Hapus Halaman PDF):** Sebagai pengguna, saya ingin melihat pratinjau halaman dalam bentuk *thumbnail* dan menghapus halaman yang tidak diperlukan dari sebuah PDF, agar dokumen yang dikirim hanya memuat halaman yang relevan tanpa merusak file asli.
- **US-06 (Simpan & Share Instan):** Sebagai pengguna, saya ingin menyimpan file hasil ke penyimpanan lokal dengan nama file yang jelas dan langsung membagikannya ke aplikasi lain (misal WhatsApp/email), agar proses selesai dalam satu alur tanpa *watermark*.
- **US-07 (Riwayat Hasil Proses):** Sebagai pengguna, saya ingin melihat daftar semua file PDF yang pernah saya hasilkan lewat fitur *Scan*, *Gabung*, atau *Hapus Halaman* di tab **Riwayat**, agar saya dapat membagikan ulang atau menghapusnya tanpa mencarinya manual di File Manager.

---

## 5. Functional Requirements

Seluruh kebutuhan fungsional v1 ditandai dengan kata **MUST** dan mencakup kriteria penerimaan yang dapat diuji.

### FR-01 — Beranda Minimalis & Navigasi Bawah 2 Tab
**Requirement:**  
Sistem **MUST** menampilkan navigasi bawah sederhana berisi tepat **2 tab**: **`Beranda`** dan **`Riwayat`**, tanpa layar *login*, tanpa *onboarding* wajib berpanjang-panjang, dan tanpa elemen iklan/banner/pop-up. Tab **`Beranda`** **MUST** menyediakan dua titik masuk utama yang jelas: **Scan Dokumen** dan **Kelola PDF** (pilihan *Gabung PDF* dan *Hapus Halaman*).

**Related User Story:** US-01

**Acceptance Criteria:**
- Saat aplikasi dibuka pertama kali atau berikutnya, pengguna langsung berada di tab **Beranda** dan melihat **Scan Dokumen**, **Kelola PDF**, serta navigasi bawah **Beranda / Riwayat** tanpa koneksi internet maupun *login*.
- Tidak ada elemen iklan, *watermark*, menu kosong, atau permintaan berlangganan di layar mana pun.

---

### FR-02 — Pemindaian Dokumen Multi-Halaman, *Auto-Crop*, & Rotasi
**Requirement:**  
Sistem **MUST** membuka pemindai kamera dokumen yang mendukung pengambilan satu atau beberapa halaman dalam satu sesi, deteksi tepi kertas otomatis (*auto-crop* dengan koreksi perspektif), penyesuaian *crop* manual, serta rotasi 90°. Sistem juga **MUST** mendukung impor foto dokumen dari galeri perangkat melalui alur pemindai yang sama.

**Related User Story:** US-02

**Acceptance Criteria:**
- Jika izin kamera ditolak, sistem menampilkan pesan penjelasan singkat beserta opsi membuka pengaturan perangkat atau membatalkan kembali ke beranda tanpa *crash*.
- Pengguna dapat memindai minimal 1 hingga 30 halaman dalam satu sesi (batas aman v1 `[ASUMSI]`).
- Jika pengguna membatalkan sesi pemindaian di tengah jalan, sistem kembali ke layar sebelumnya dengan aman tanpa menyimpan file sampah permanen.

---

### FR-03 — Filter "Format Dokumen"
**Requirement:**  
Sistem **MUST** menyediakan mode filter pengolahan gambar dokumen agar hasil pindaian tidak sekadar berupa foto mentah, minimal mencakup: **Original**, **Auto-Enhance** (peningkatan kontras & pembersihan bayangan/latar), **Grayscale**, dan **Black & White**.

**Related User Story:** US-03

**Acceptance Criteria:**
- Pengguna dapat mengganti filter per halaman atau melihat pratinjau hasil sebelum mengonfirmasi output PDF.
- Output PDF hasil filter **MUST** terbebas dari *watermark* aplikasi apa pun.
- `[ASUMSI]` Kualitas keterbacaan teks pada mode *Auto-Enhance* akan divalidasi dengan 5 sampel dokumen nyata pribadi selama pengembangan *Irisan 1*.

---

### FR-04 — Konfirmasi Halaman Hasil *Scan* Sebelum Ekspor
**Requirement:**  
Setelah sesi pemindaian selesai, sistem **MUST** menampilkan layar ringkasan hasil *scan* yang berisi jumlah halaman, pratinjau singkat, opsi menambah halaman (*scan* ulang/tambahan), menghapus halaman hasil *scan* yang keliru, serta tombol aksi **Simpan PDF** dan **Bagikan**.

**Related User Story:** US-02, US-03, US-06

**Acceptance Criteria:**
- Pengguna dapat menghapus 1 halaman tertentu dari hasil *scan* sebelum PDF dibuat.
- Jika seluruh halaman dihapus, tombol **Simpan PDF** dan **Bagikan** dinonaktifkan hingga minimal tersisa 1 halaman.

---

### FR-05 — Impor Berkas PDF Lokal & Validasi Keamanan Input
**Requirement:**  
Sistem **MUST** memungkinkan pengguna memilih satu atau lebih berkas PDF dari penyimpanan lokal perangkat melalui pemilih file sistem (*document picker*). Sistem **MUST** memvalidasi berkas sebelum diproses dan menolak berkas yang tidak didukung secara ramah.

**Related User Story:** US-04, US-05

**Acceptance Criteria:**
- Hanya berkas berformat PDF yang dapat dipilih untuk alur *Merge* dan *Hapus Halaman*.
- Jika berkas terenkripsi/*password-protected* atau rusak (*corrupted*), sistem tidak *crash* dan menampilkan pesan kesalahan yang mudah dipahami.
- Jika jumlah halaman total melebihi batas aman v1 (**30 halaman**) atau ukuran berkas melebihi **±25 MB** `[ASUMSI]`, sistem menampilkan peringatan batas ukuran/halaman dan mencegah pemrosesan berat yang memicu kegagalan memori.
- Jika pengguna membatalkan pemilih file, sistem kembali ke layar sebelumnya tanpa pesan error.

---

### FR-06 — Gabung Berkas PDF (*Merge*)
**Requirement:**  
Sistem **MUST** memungkinkan pengguna memilih minimal 2 berkas PDF lokal, menampilkan daftar berkas yang dipilih (beserta nama file, jumlah halaman, dan tombol hapus dari antrean), serta menggabungkannya secara berurutan menjadi satu berkas PDF baru tanpa memodifikasi berkas sumber asli.

**Related User Story:** US-04, US-06

**Acceptance Criteria:**
- Tombol **Gabungkan PDF** hanya aktif apabila terdapat minimal 2 berkas PDF valid dalam antrean.
- Urutan halaman pada berkas hasil sesuai dengan urutan daftar berkas (berkas 1 → berkas 2 → dst.).
- Selama proses penggabungan berlangsung, sistem menampilkan indikator *loading* dan mencegah ketukan ganda pada tombol proses.
- Berkas sumber asli tetap utuh dan tidak berubah.

---

### FR-07 — Hapus Halaman PDF (*Thumbnail Preview*)
**Requirement:**  
Sistem **MUST** merender dan menampilkan pratinjau *thumbnail* setiap halaman dari berkas PDF yang dipilih beserta nomor halamannya, memungkinkan pengguna menandai satu atau beberapa halaman untuk dihapus, menampilkan konfirmasi jumlah halaman yang akan disimpan, lalu membuat berkas PDF baru tanpa halaman yang ditandai.

**Related User Story:** US-05, US-06

**Acceptance Criteria:**
- Pengguna dapat menandai/membatalkan tanda hapus pada halaman secara visual dengan indikator jelas (tidak hanya bergantung pada perbedaan warna tipis).
- Sistem **MUST** mencegah pengguna menghapus *seluruh* halaman dokumen (minimal 1 halaman wajib tersisa agar tombol **Simpan PDF Baru** aktif).
- Berkas hasil merupakan salinan baru; berkas sumber asli tidak pernah ditimpa atau dihapus.
- *Thumbnail* dimuat secara bertahap/efisien agar aplikasi tetap responsif hingga 30 halaman.

---

### FR-08 — Ekspor Lokal, Penamaan Sederhana, & *Share* Instan
**Requirement:**  
Untuk setiap hasil *Scan*, *Merge*, atau *Hapus Halaman*, sistem **MUST** menghasilkan berkas PDF valid berformat standar, menyediakan kolom ubah nama file sederhana (dengan nilai default berstempel waktu yang mudah dikenali, mis. `Scan_2026-12-25_2200.pdf`), memungkinkan penyimpanan ke penyimpanan perangkat, dan menyediakan tombol **Bagikan** yang memanggil lembar berbagi bawaan Android (*Share Sheet*).

**Related User Story:** US-06

**Acceptance Criteria:**
- Nama file kosong atau memuat karakter ilegal otomatis dinormalisasi/divalidasi sebelum disimpan.
- File output tersimpan tanpa *watermark*, tidak memerlukan koneksi internet, dan dapat langsung dibuka oleh penampil PDF standar Android.
- Tombol **Bagikan** langsung membuka dialog berbagi sistem Android (misal WhatsApp, Email, Drive) membawa file PDF yang baru dihasilkan.

### FR-09 — Tab Riwayat Lokal (`expo-sqlite` Offline)
**Requirement:**  
Setiap kali pengguna berhasil menghasilkan berkas PDF melalui fitur *Scan*, *Gabung PDF*, atau *Hapus Halaman*, sistem **MUST** menyimpan metadata berkas tersebut (nama, jenis fitur asal, jumlah halaman, ukuran berkas, waktu dibuat, dan lokasi URI lokal) ke database lokal perangkat (**`expo-sqlite`**, 100% *offline*) dan menampilkannya pada tab **`Riwayat`** secara terurut dari yang terbaru.

**Related User Story:** US-07

**Acceptance Criteria:**
- Tab **Riwayat** menampilkan daftar seluruh file hasil proses lengkap dengan *badge* asal fitur (`Scan`, `Gabung`, atau `Hapus`), jumlah halaman, ukuran file, dan tanggal dibuat.
- Pengguna dapat menekan tombol **Bagikan** untuk mengirim ulang file dari Riwayat atau **Hapus** (dengan konfirmasi) untuk menghapus catatan serta salinan lokal buatan Scanin *(tidak pernah menghapus file sumber asli pengguna)*.
- Jika file lokal sudah dihapus di luar aplikasi (misal lewat File Manager HP), sistem tidak *crash* dan menampilkan status `"File tidak ditemukan"` beserta opsi membersihkan entri tersebut dari Riwayat.
- Jika belum ada file yang diproses, sistem menampilkan *empty state* informatif tanpa iklan atau *placeholder* palsu.

---

## 6. Non-Functional Requirements

### Performance
- **NFR-01:** Alur inti pemindaian 1–5 halaman atau penggabungan 2 PDF kecil hingga siap dibagikan ditargetkan selesai dalam **< 60 detik** oleh pengguna.
- **NFR-02:** Setiap operasi asinkron yang memakan waktu lebih dari 300 ms (seperti *render thumbnail*, *merge*, dan penulisan PDF) **MUST** menampilkan indikator proses yang jelas sehingga UI tidak tampak macet.

### Reliability
- **NFR-03:** Sistem **MUST** menangani kegagalan umum secara terkendali (izin kamera ditolak, file rusak/ber-password, penyimpanan penuh, atau pembatalan aksi) dengan pesan Bahasa Indonesia yang jelas dan jalur pemulihan aman tanpa *crash*.
- **NFR-04:** Seluruh operasi pemrosesan file bersifat *non-destructive*: file PDF asli milik pengguna tidak boleh terhapus atau tertimpa oleh proses *merge* maupun hapus halaman.

### Security & Privacy
- **NFR-05:** Seluruh pemrosesan dokumen (pemindaian, filter, *merge*, hapus halaman, penyimpanan) **MUST** berjalan **100% lokal (*offline-first*)** tanpa mengirim gambar, metadata, maupun file PDF ke server eksternal mana pun. Aplikasi tidak boleh menyertakan SDK iklan, pelacak, maupun autentikasi akun.

### Accessibility & Usability
- **NFR-06:** Seluruh tombol aksi utama dan elemen sentuh pemilihan halaman **MUST** memiliki area sentuh nyaman (minimal 44–48 dp), rasio kontras teks yang memadai, serta label yang jelas (*icon* kritis didampingi teks atau label aksesibilitas).

### Compatibility & Maintainability
- **NFR-07:** Aplikasi menargetkan perangkat **Android 7.0 (API 24) atau lebih baru** dengan Google Play Services (untuk *engine* pemindaian dokumen), dibangun dengan pendekatan *stack* yang telah dikunci pada [03-scope.md](./03-scope.md) (**Expo + TypeScript + EAS Build + NativeWind + gluestack-ui**) sehingga tidak memerlukan Android Studio lokal saat pengembangan.

---

## 7. Scope

### In Scope (v1 — Maksimal 5 Fitur Inti)
- Beranda minimalis tanpa iklan, tanpa *login*, tanpa *watermark* (FR-01).
- Pemindaian dokumen multi-halaman, *auto-crop*, dan rotasi dasar (FR-02).
- Filter "format dokumen": *Original*, *Auto-Enhance*, *Grayscale*, *Black & White* (FR-03, FR-04).
- Impor & validasi PDF lokal + gabung PDF (*merge*) (FR-05, FR-06).
- Hapus halaman PDF dengan pratinjau *thumbnail* (FR-07).
- Penyimpanan lokal (`expo-file-system`), penamaan sederhana, & *Share* instan (FR-08).
- Navigasi bawah 2 tab (**`Beranda`** & **`Riwayat`**) serta pencatatan riwayat file lokal *offline* via `expo-sqlite` (FR-01, FR-09).

### Out of Scope (Di Luar v1)
- **Kandidat v1.1 (*Should Have* — Irisan 3):**
  - **Tanda Tangan Visual dari Foto Kertas Putih:** memotret/memilih foto TTD di kertas putih bersih → *crop* → hapus latar putih menjadi PNG transparan → tempel & *resize* pada halaman PDF → *flatten* ke PDF baru.
  - Pengaturan urutan halaman (*drag-and-drop reorder*).
  - *Share-to-App* (*Android Intent*) langsung dari WhatsApp/File Manager.
  - Preset filter kontras tambahan apabila hasil *Auto-Enhance* standar dirasa kurang tajam.
- **Rencana Di Luar MVP (`v2+` / Eksplorasi Lanjutan):**
  - Sinkronisasi *cloud* database metadata menggunakan **Turso**.
  - Konversi berbagai format file (Word/Excel/PPT ↔ PDF).
  - Kompresi ukuran file PDF dengan preset kualitas.
- **Ditolak / Tidak Direncanakan:**
  - Tanda tangan digital kriptografis / sertifikat elektronik.
  - OCR (*ekstraksi teks*), *password/encrypt* PDF, *cloud storage* file dokumen pribadi, akun/login, iklan, *analytics*/pelacak.
  - *Custom* OpenCV *pipeline* dari nol.
  - Dukungan iOS dan rilis publik Play Store pada siklus awal.

---

## 8. Assumptions, Open Questions & Risks

- `[ASUMSI]` **Batas Aman File v1:** Batas 30 halaman / ±25 MB per file PDF cukup untuk dokumen administratif harian dan aman bagi pemrosesan memori JavaScript di perangkat Android menengah.
- `[ASUMSI]` **Kualitas Filter Standar:** Filter *Auto-Enhance / Grayscale / B&W* dari *engine* pemindai siap pakai mampu memenuhi ekspektasi keterbacaan dokumen pribadi tanpa *tuning* OpenCV manual.
- `[ASUMSI]` **Penyimpanan Tanpa Database:** Pada v1, penggunaan *file system* lokal sudah memadai karena pengguna mengelola hasil akhir di File Manager HP atau langsung membagikannya lewat *Share Sheet*.
- `[RISIKO]` **Memori Saat *Merge/Thumbnail*:** Memuat banyak halaman bergambar secara bersamaan dapat memicu *Out-Of-Memory* (OOM) pada perangkat RAM rendah → dimitigasi dengan batas 30 halaman/25 MB, *lazy rendering* thumbnail resolusi kecil, dan indikator *loading*.
- `[RISIKO]` **Antrean Build *Cloud* Gratis:** Karena tidak menggunakan Android Studio lokal, kuota gratis EAS Build terbatas (15 *build* Android/bulan) dengan antrean prioritas rendah → dimitigasi dengan membangun *development client* sekali di awal dan mengiterasi UI/logika lewat *hot-reload*.
- `[RISIKO]` **Ketergantungan Play Services:** *Engine* pemindai dokumen ML Kit membutuhkan perangkat Android dengan Google Play Services aktif dan mengunduh komponen model saat pemakaian pertama (perlu internet sekali saat inisiasi awal, selanjutnya *offline*).
- `[RISIKO]` **Kemiripan Nama Publik:** Terdapat aplikasi historis bernama *ScanIN* dan aplikasi serupa (*ScanOn*) di Play Store; tidak menghambat pemakaian pribadi, namun perlu pengecekan merek/nama ulang jika kelak dirilis ke publik.
- `[PERTANYAAN]` Berapa minimal jumlah halaman atau kasus uji *merge* terbesar yang ingin dipastikan lancar pada HP pribadi (apakah batas 30 halaman / ±25 MB sudah sesuai)?

---

## 9. Changelog

| Versi | Tanggal | Perubahan | Alasan |
|---|---|---|---|
| 1.0 | 2026-12-25 | Draf awal PRD mencakup 6 User Stories, FR-01 s.d. FR-08, NFR-01 s.d. NFR-07, dan pemisahan cakupan v1 / v1.1 / v2+. | Penjabaran kebutuhan produk dari cakupan yang telah disetujui. |
| 1.1 | 2026-12-25 | Menetapkan nama produk **Scanin**, menambahkan catatan risiko kemiripan nama bila kelak dirilis publik, dan menaikkan status menjadi `Approved`. | Persetujuan cakupan kebutuhan dan penetapan identitas produk sebelum perancangan desain. |
| 1.2 | 2026-12-25 | Memperbarui `FR-01` dan menambahkan `US-07` + `FR-09` untuk **navigasi bawah 2 tab (`Beranda` & `Riwayat`)** berbasis **`expo-sqlite`** *offline*. | Mengakomodasi akses cepat dan *share* ulang berkas hasil proses tanpa menambah *cloud sync* (**Turso** tetap di `v2+`). |
