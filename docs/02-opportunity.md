# Framing & Opportunity Mapping — Scanner Dokumen

| Metadata | Keterangan |
|---|---|
| **Versi** | 1.0 |
| **Tanggal** | 2026-12-25 |
| **Status** | In Review |
| **Penulis** | Tim Produk |
| **Referensi** | [project-context.md](./project-context.md), [01-discovery.md](./01-discovery.md) |

---

## 1. TL;DR

Arah proyek ini dikunci sebagai **utilitas pribadi Android sekaligus sarana belajar pengembangan aplikasi *mobile*** (dengan kemungkinan rilis publik opsional di kemudian hari apabila terbukti membantu). Fokus framing diarahkan pada tiga peluang utama: (1) menghasilkan pindaian berformat dokumen bersih (bukan foto mentah) tanpa iklan, (2) menggabungkan dan menghapus halaman PDF secara lokal tanpa berpindah aplikasi, dan (3) menjaga arsitektur cukup sederhana agar proyek selesai hingga rilis v1 di perangkat pribadi. Dokumen ini memetakan **3 opsi solusi untuk tiap peluang**, *value proposition* inti, pemetaan risiko asumsi di 8 kategori, serta 2 eksperimen termurah sebelum mengunci cakupan MVP dan spesifikasi teknis.

---

## 2. Konteks & Analisis Jobs-to-be-Done (Job Map)

Berdasarkan [01-discovery.md](./01-discovery.md), tujuan proyek telah dipertajam menjadi dua sasaran yang saling menguatkan:
1. **Utilitas nyata:** Menggantikan kebiasaan membuka CamScanner (yang beriklan dan berat) serta layanan PDF terpisah untuk kebutuhan sporadis merapikan dokumen di Android.
2. **Pembelajaran teknis:** Mempelajari siklus pengembangan aplikasi *mobile* Android secara utuh dari nol hingga aplikasi terpasang dan dipakai sehari-hari di perangkat sendiri.

### 2.1 Ringkasan 3 Dimensi Job & Pemicu (Job Drivers)

| Dimensi | Deskripsi |
|---|---|
| **Functional Jobs** | Memindai dokumen fisik dengan kontras kertas putih & teks tajam; menggabungkan beberapa berkas PDF atau hasil pindaian; menghapus halaman yang tidak diinginkan; menyimpan dan membagikan file lokal siap kirim. |
| **Emotional Jobs** | Merasa cepat dan tidak terganggu (bebas iklan *pop-up*, bebas layar *upsell*); sekaligus merasakan kepuasan belajar dan kepemilikan penuh atas alat yang dibuat sendiri. |
| **Social Jobs** | Mengirim dokumen administratif yang tampak rapi dan profesional (tanpa *watermark*, tanpa latar belakang gelap/miring), serta memiliki proyek portofolio teknis yang fungsional. |
| **Job Drivers (Konteks)** | Perangkat Android pribadi; frekuensi penggunaan jarang (bulanan/insidental `[ASUMSI]`); pengembang solo dengan waktu belajar terbatas. |

### 2.2 Dekomposisi Langkah Kerja (*Universal Job Map*)

| Langkah Job | Tujuan Pengguna | Titik Friksi Saat Ini | Peluang Perbaikan |
|---|---|---|---|
| **1. Define / Locate** | Menemukan alat saat mendadak butuh *scan* atau rapikan PDF. | Aplikasi terasa berat saat dibuka dan penuh tombol fitur tak terpakai. | Layar awal super ringkas dengan dua aksi utama: *Scan* dan *Edit PDF*. |
| **2. Prepare** | Menyiapkan dokumen atau memilih berkas PDF dari penyimpanan HP. | Berpindah-pindah antara aplikasi *scanner* dan alat PDF web/eksternal. | Impor PDF lokal maupun lanjutkan langsung dari hasil *scan* di satu alur. |
| **3. Execute** | Mengambil gambar dokumen / menggabung & menghapus halaman PDF. | Iklan *interstitial* memotong alur; hasil *scan* bawaan terasa seperti foto biasa. | Pemrosesan *offline* bebas iklan dengan peningkatan kontras otomatis. |
| **4. Confirm / Modify** | Mengecek hasil keterbacaan teks, memotong tepi, menghapus halaman salah. | Keterbatasan edit/hapus halaman pada *scanner* biasa atau batas file pada versi gratis. | Pratinjau thumbnail halaman yang ringan dengan aksi hapus & atur ulang dasar. |
| **5. Conclude** | Menyimpan PDF lokal tanpa *watermark* dan membagikannya (misal WA/email). | Ukuran file membengkak, muncul *watermark* versi gratis, atau harus unggah ke *cloud*. | Ekspor langsung ke penyimpanan lokal dan tombol *Share* instan. |

---

## 3. Opportunity Solution Tree (OST)

### 3.1 Desired Outcome (Sasaran Terukur)

> **Aplikasi terpasang dan aktif dipakai di perangkat Android pribadi sebagai pengganti CamScanner untuk tugas *scan* berformat dokumen + gabung/hapus halaman PDF (alur inti < 60 detik, 0 iklan, 0 *watermark*), sekaligus menyelesaikan proyek belajar aplikasi *mobile* v1 secara tuntas tanpa terhenti karena kompleksitas berlebih.**

### 3.2 Peta Peluang, Solusi Kandidat & Eksperimen

```mermaid
flowchart LR
    Outcome["Desired Outcome: Utilitas Android Pribadi (<60 dtk, 0 iklan) & Belajar Mobile v1 Tuntas"]

    O1["O1: Hasil scan bersih berformat dokumen (bukan foto biasa)"]
    O2["O2: Gabung & hapus halaman PDF di satu tempat tanpa pindah app"]
    O3["O3: Proyek belajar mobile selesai ringan & mudah dirawat solo"]

    Outcome --> O1
    Outcome --> O2
    Outcome --> O3

    S1A["S1A: Library/API scanner bawaan (auto-enhance, B&W, shadow removal)"]
    S1B["S1B: Pipeline image processing custom (filter Magic Color manual)"]
    S1C["S1C: Hibrida (deteksi tepi library + preset kontras lokal)"]

    S2A["S2A: Mini editor halaman PDF lokal (impor multi-PDF, thumbnail, hapus, merge)"]
    S2B["S2B: Append hasil scan ke PDF yang sudah ada saja (tanpa impor multi-PDF)"]
    S2C["S2C: Alur Share-to-App dari File Manager/WA ke layar merge/delete"]

    S3A["S3A: Arsitektur offline-first murni, library stabil, tanpa backend/akun"]
    S3B["S3B: Modular lokal dengan slot ekstensi untuk fitur konversi file masa depan"]
    S3C["S3C: Aplikasi berbasis Web/PWA (ditantang untuk tujuan belajar mobile)"]

    O1 --> S1A
    O1 --> S1B
    O1 --> S1C

    O2 --> S2A
    O2 --> S2B
    O2 --> S2C

    O3 --> S3A
    O3 --> S3B
    O3 --> S3C
```

### 3.3 Perbandingan Awal Kandidat Solusi

| Peluang | Solusi Kandidat | Nilai Utama | Biaya / Risiko Teknis | Nilai Belajar *Mobile* |
|---|---|---|---|---|
| **O1: Scan Berformat Dokumen** | **S1A:** API/library *document scanner* bawaan Android (mis. ML Kit Document Scanner) | Cepat jadi, *auto-crop*, *shadow removal*, & *enhance* langsung stabil tanpa *tuning* manual berat | `[RISIKO]` Bergantung pada layanan perangkat (Play Services) dan pilihan filter terbatas pada mode bawaan API | Sedang (belajar integrasi SDK kamera/dokumen & manajemen *permission*) |
| | **S1B:** Pipeline *image processing* *custom* (mis. OpenCV lokal) | Kontrol penuh atas tampilan kontras ala *Magic Color*; bebas ketergantungan Play Services | **Tinggi:** ukuran APK bisa membengkak, kalibrasi cahaya/bayangan sulit, rawan *crash*/lambat di HP menengah | Tinggi (image processing, *native bindings*, optimasi memori) |
| | **S1C:** Hibrida (deteksi tepi pakai library + preset filter lokal ringan) | Kompromi seimbang: ukuran kecil, tetap bisa menyesuaikan ketajaman putih-hitam sesuai selera | **Sedang:** perlu pengujian konsistensi filter di berbagai kondisi pencahayaan | Tinggi & terarah (kamera/crop + manipulasi *bitmap* lokal) |
| **O2: Merge & Hapus PDF** | **S2A:** Mini editor halaman lokal (impor banyak PDF, thumbnail, hapus halaman, *merge*) | Menuntaskan kebutuhan utama gabungan dalam satu layar intuitif | **Sedang:** manajemen memori saat memuat PDF besar/banyak halaman | Tinggi (*file picker* SAF, *rendering* thumbnail, manipulasi PDF lokal) |
| | **S2B:** Hanya gabung hasil *scan* baru ke PDF lama (*append only*) | Sangat sederhana dan kecil | Rendah secara teknis, tetapi gagal menyelesaikan kasus menggabungkan dua file PDF eksternal | Rendah–Sedang |
| | **S2C:** *Share-to-App* (*Android Intent*) langsung ke mode *merge/delete* | Alur sangat cepat saat menerima PDF dari WhatsApp/email | Rendah–Sedang (melengkapi **S2A**, tidak menggantikan pemilih file internal) | Tinggi (belajar *Android Intent filters* & navigasi) |
| **O3: Selesai & Ringan** | **S3A:** *Offline-first* murni tanpa backend, tanpa login, library PDF & kamera terawat | Nol biaya server, cepat dirilis ke perangkat sendiri, ukuran ramping | Rendah (hanya perlu pemilihan library yang masih aktif dirawat) | Fokus penuh pada fundamental *mobile* (UI, state, storage, file I/O) |
| | **S3B:** Arsitektur modular dengan slot konversi file masa depan | Siap dikembangkan bila nanti benar-benar ingin merilis ke publik | **Sedang:** risiko *over-engineering* di awal bila belum ada kebutuhan nyata | Sedang–Tinggi |
| | **S3C:** Web / PWA | Cepat di-*deploy* lintas OS | **Tinggi (tidak selaras):** akses kamera/crop dokumen & pemrosesan PDF besar terbatas; kurang menjawab tujuan belajar *mobile app* | Rendah (untuk target *mobile*) |

> **Catatan Strategis:** Pilihan final antar-solusi serta pemilihan *tech stack* *mobile* (belum dikunci — opsi akan dibandingkan berdasarkan beban belajar dan dukungan library) akan diputuskan pada tahap penetapan *scope* dan spesifikasi teknis.

---

## 4. Value Proposition (6-Part JTBD)

### Segmen Utama: Pengguna Android Pribadi (Utilitas Cepat & Proyek Belajar)

| Komponen | Deskripsi |
|---|---|
| **1. Who** | Pengguna Android yang sesekali membutuhkan digitalisasi dokumen fisik dan pengolahan ringan file PDF (sekaligus pengembang solo yang sedang belajar membangun aplikasi *mobile*). |
| **2. Why (Core Job & Problem)** | Ingin memindai dokumen dengan tampilan bersih seperti kertas ter-scan serta menggabungkan/menghapus halaman PDF dengan cepat tanpa hambatan iklan atau beban aplikasi berlebih. |
| **3. What Before (Current State & Friction)** | Memakai CamScanner yang dipenuhi iklan *full-screen*, fitur tak terpakai, dan *watermark* gratis; serta berpindah ke alat PDF terpisah untuk *merge* dan hapus halaman `[ASUMSI]`. |
| **4. How (Solution Mechanism)** | Satu aplikasi Android lokal (*offline-first*) yang ramping dengan fokus pada dua alur inti: pemindaian berfilter dokumen (*auto-crop* + peningkatan kontras/putih bersih) dan pengelolaan halaman PDF (*merge* & *delete*), tanpa iklan, akun, maupun *cloud*. |
| **5. What After (Improved Outcome)** | Seluruh proses dari buka aplikasi hingga file PDF bersih siap dibagikan selesai dalam satu tempat (< 60 detik alur inti, 0 iklan, 0 *watermark*), sekaligus menghasilkan satu aplikasi *mobile* fungsional yang tuntas dibuat dan terpasang di perangkat pribadi. |
| **6. Alternatives** | **FairScan / OSS Document Scanner** (scanner bebas iklan) + **PDFgear** (*merge/delete* bebas iklan) atau **CamScanner**. Alasan memilih/membangun solusi ini: menggabungkan dua tugas inti dalam satu utilitas super ramping sesuai alur pribadi **dan** memberi nilai tambah belajar membangun aplikasi *mobile* secara nyata. |

**Value Proposition Statement:**
> Untuk **pengguna Android pribadi** yang sesekali harus memindai dokumen dan merapikan PDF namun frustrasi oleh iklan dan aplikasi *bloat*, **Scanner Dokumen** adalah **utilitas *offline-first* ultra-ringan** yang menggabungkan pemindaian berformat dokumen bersih serta *merge/delete* halaman PDF dalam satu alur cepat tanpa iklan dan tanpa *watermark*, tidak seperti **CamScanner** yang penuh iklan maupun kombinasi aplikasi terpisah yang memecah alur kerja.

---

## 5. Pemetaan Asumsi & Risiko (8 Kategori)

Penilaian dilakukan secara kualitatif (*Impact × Uncertainty*) tanpa perkalian skor numerik.

| Kategori Risiko | Asumsi `[ASUMSI]` | Dampak jika Salah | Bukti Saat Ini & Ketidakpastian | Prioritas Uji | Cara Uji Termurah |
|---|---|---|---|---|---|
| **Value** | Menggabungkan *scan enhance* dan *merge/delete* PDF dalam satu aplikasi terasa jauh lebih praktis dibandingkan memasang dua aplikasi gratis (FairScan + PDFgear). | Sedang (tetap bernilai sebagai proyek belajar, namun berisiko jarang dipakai). | Belum ada uji perbandingan langsung (Ketidakpastian: **Tinggi**). | Uji Sekarang | Eksperimen 1 (uji banding alur pribadi). |
| **Usability** | Pengguna dapat memindai → pilih filter dokumen → simpan/bagikan atau *merge/delete* halaman dalam < 60 detik tanpa layar tutorial panjang. | Sedang (aplikasi akhirnya tetap ditinggalkan dan kembali ke kebiasaan lama). | Belum diuji dalam bentuk alur layar (Ketidakpastian: **Sedang**). | Uji saat Desain | Prototipe alur layar sederhana (5–7 layar inti). |
| **Viability** | Biaya waktu belajar & pengembangan tetap seimbang karena lingkup dibatasi ketat (nol biaya server/API berbayar). | Tinggi (proyek mangkrak bila waktu tergerus *over-engineering* atau *maintenance* berat). | Proyek dikerjakan solo dengan target belajar (Ketidakpastian: **Sedang**). | Pantau | Tetapkan batas fitur v1 yang ketat (*timebox*). |
| **Feasibility** | Library *document scanner* / pemrosesan gambar di Android mampu menghasilkan tampilan teks putih-kontras tinggi setara kebutuhan tanpa *native C++* yang rumit. | **Tinggi** (hasil *scan* terlihat seperti foto biasa sehingga alasan utama proyek gagal). | Dokumentasi ML Kit menyebut adanya *auto-enhance* & *shadow removal*, tetapi belum diuji visual dengan dokumen nyata (Ketidakpastian: **Tinggi**). | **Uji Sekarang** | Eksperimen 2 (uji sampel dokumen nyata dengan filter standar vs ekspektasi). |
| **Ethics / Privacy** | Seluruh pemrosesan berjalan lokal (*offline*) tanpa mengirim KTP/dokumen pribadi ke server pihak ketiga. | Tinggi (terutama jika suatu saat dirilis ke publik dan memproses dokumen sensitif). | Dapat dipastikan melalui arsitektur *offline-first* (Ketidakpastian: **Rendah**). | Pantau | Tidak menambahkan *analytics*, *cloud SDK*, maupun izin internet yang tidak perlu. |
| **Go-to-Market** | *(Relevansi rendah saat ini)* Apabila suatu hari dipublikasikan, narasi "ringan, offline, scan + PDF tanpa iklan" cukup membedakannya dari aplikasi open-source sejenis. | Rendah (karena rilis publik bukan tujuan utama saat ini). | Belum diuji ke pasar luas (Ketidakpastian: **Tinggi**). | Tunda | Evaluasi ulang hanya setelah v1 aktif dipakai pribadi. |
| **Strategy & Objectives** | Memasukkan fitur konversi multi-format file sejak v1 akan merusak fokus belajar dan membuat aplikasi menjadi *bloat*. | Tinggi (menghambat penyelesaian v1 dan memperbesar ukuran aplikasi). | Banyak library konversi Office→PDF di Android berukuran besar atau bergantung server (Ketidakpastian: **Rendah**). | Kunci Keputusan | Parkir konversi multi-format di luar v1 (*Won't / Future*). |
| **Team** | Pengembang solo memiliki stamina dan kapasitas waktu menyelesaikan fitur inti (*scan + merge + delete*) hingga APK terpasang di perangkat pribadi. | Tinggi (risiko *abandoned side project*). | Waktu belajar belum ditentukan secara eksplisit (Ketidakpastian: **Sedang**). | Pantau | Rencanakan *milestone* vertikal tipis (bisa dipakai dulu baru dipoles). |

---

## 6. Rencana Eksperimen Termurah (*Pretotypes* & Hipotesis XYZ)

Sebelum menulis kode aplikasi penuh, lakukan dua uji cepat berbiaya rendah untuk menguji asumsi paling menentukan (*High Impact + High Uncertainty*).

### Eksperimen 1: Uji Patokan Kualitas "Format Dokumen" (Feasibility)
- **Asumsi yang diuji:** `[ASUMSI]` Fitur *auto-enhance / grayscale / B&W* pada mesin *scanner* siap pakai Android (tanpa *tuning* OpenCV manual) sudah cukup bersih dan mirip ekspektasi *Magic Color* CamScanner.
- **Hipotesis XYZ:** *Setidaknya **80% (4 dari 5)** sampel dokumen nyata pribadi (misal: KTP/kartu, kertas HVS tulisan tangan, struk, formulir cetak, kondisi cahaya redup) yang dipindai menggunakan Google Drive / FairScan menghasilkan keterbacaan teks yang dinilai "cukup layak dikirim tanpa perlu pindah ke CamScanner".*
- **Metode & Skenario:** Pindai 5 dokumen nyata dengan HP Android sendiri menggunakan **FairScan** dan **Google Drive** (aktifkan filter *enhance/B&W*), lalu bandingkan berdampingan dengan hasil CamScanner.
- **Ambang Keputusan:**
  - **Pass (≥ 4/5 layak):** Cukup gunakan pendekatan **S1A** (API/library *scanner* siap pakai) → hemat waktu belajar secara drastis dan risiko rendah.
  - **Pivot (≤ 3/5 layak):** Pertimbangkan **S1C** (tambah preset filter kontras/white-balance lokal di atas hasil *crop* library) untuk mencapai kualitas yang diinginkan.
- **Estimasi Effort:** 20–30 menit (nol kode).

### Eksperimen 2: Uji Banding Gesekan Alur (Value)
- **Asumsi yang diuji:** `[ASUMSI]` Memisahkan tugas *scan* dan *merge/delete* PDF ke dua aplikasi gratis (mis. FairScan + PDFgear) tetap terasa merepotkan dibandingkan membangun satu aplikasi mini.
- **Hipotesis XYZ:** *Selama **1–2 minggu pemakaian nyata** (atau simulasi 3 skenario tugas: scan 3 halaman, gabung 2 PDF eksternal, hapus 1 halaman salah), pengguna tetap merasakan hambatan nyata (> 1 langkah membingungkan atau > 60 detik per tugas) pada kombinasi aplikasi yang sudah ada.*
- **Metode & Skenario:** Catat waktu dan rasa frustrasi pada 3 skenario tersebut memakai aplikasi gratis tanpa iklan.
- **Ambang Keputusan:**
  - **Lanjut bangun all-in-one (S2A):** Jika memang terasa lebih nyaman digabung, atau jika motivasi utama belajar *mobile* ingin melatih kedua kemampuan (*camera scan* + *PDF manipulation*).
  - **Persempit belajar (S1A saja dulu):** Jika PDFgear sudah sangat mulus untuk *merge/delete* dan waktu belajar ingin difokuskan agar rilis v1 jauh lebih cepat tercapai.
- **Estimasi Effort:** 30–45 menit simulasi (nol kode).

---

## 7. Pertimbangan Teknis & Dampak Pemeliharaan

- **Empati ke pengembang solo:** Memilih pendekatan yang mengutamakan library matang (dibanding menulis algoritma *edge detection* dan *PDF parser* dari nol) menjaga kode tetap mudah dibaca, mudah di-debug, dan mengurangi risiko ukuran aplikasi membengkak.
- **Posisi *Tech Stack*:** Belum dikunci pada dokumen ini. Pada tahap perancangan teknis berikutnya, opsi *stack* Android (mis. *Native Kotlin* vs *Cross-platform* seperti *Flutter* / *React Native*) akan dibandingkan berdasarkan kemudahan belajar, ketersediaan library *document scanner* & *PDF manipulation*, serta ukuran akhir APK.
- **Tanpa ketergantungan backend:** Arsitektur *offline-first* menghilangkan kebutuhan server, database *cloud*, biaya hosting, dan risiko kebocoran data dokumen.

---

## 8. Pertanyaan Terbuka

- `[PERTANYAAN]` Apakah preferensi belajar pengembangan *mobile* condong ke **Native Android (Kotlin + Jetpack Compose)** atau **Cross-platform (mis. Flutter)**? (Memengaruhi opsi *stack* di tahap teknis).
- `[PERTANYAAN]` Jenis dokumen apa yang menjadi tolok ukur utama untuk hasil filter "format dokumen" (berwarna seperti KTP/sertifikat, atau monokrom seperti surat/formulir)?
- `[PERTANYAAN]` Apakah fitur *merge & delete* halaman PDF wajib langsung masuk v1 bersama *scanner*, atau nyaman dibagi menjadi dua rilis belajar bertahap (v1: *scanner* → v1.1: *merge & delete* PDF)?

---

## 9. Out of Scope

- Pemilihan dan penguncian *tech stack* final serta struktur kode.
- Perancangan *wireframe*, palet warna, dan spesifikasi UI rinci.
- Fitur konversi berbagai format file (Word/Excel/PPT ↔ PDF) — tetap diparkir sebagai eksplorasi pasca-v1.
- Fitur OCR (*extract text*), tanda tangan digital, *cloud sync*, autentikasi pengguna, dan monetisasi.
- Rilis publik ke Play Store serta dukungan iOS pada siklus awal.
