# Discovery & Problem Validation — Scanner Dokumen

| Metadata | Keterangan |
|---|---|
| **Versi** | 1.0 |
| **Tanggal** | 2026-12-25 |
| **Status** | In Review |
| **Penulis** | Tim Produk |
| **Referensi** | [project-context.md](./project-context.md) |

---

## 1. TL;DR

Pengguna Android yang sesekali perlu memindai dokumen fisik (dan merapikan PDF) merasa terganggu oleh iklan penuh layar, aplikasi yang makin berat (*bloated*), dan alur terpisah antara aplikasi *scanner* dengan pengelola PDF. Namun, bukti awal menunjukkan frekuensi penggunaan rendah ("tidak sering"), sampel riset masih sangat terbatas (1 observasi pribadi), dan **sudah ada alternatif Android gratis tanpa iklan** yang memenuhi sebagian besar kebutuhan tersebut (seperti OSS Document Scanner, FairScan, MakeACopy, dan PDFgear). Sebagai produk komersial publik, skor validasi masalah ini tergolong lemah (**36**); **rekomendasi utama adalah menguji alternatif yang sudah ada terlebih dahulu** atau, jika tetap ingin membangun sendiri, mempersempit fokus sebagai *personal utility* lokal super ringan (*scan enhance* + gabung/hapus halaman PDF tanpa iklan).

---

## 2. Konteks & Analisis Masalah (Jobs-to-be-Done)

Latar belakang inisiatif ini berangkat dari kebutuhan praktis pada perangkat **Android**: memindai dokumen fisik agar terlihat bersih seperti format dokumen (kontras kertas putih dan teks tajam, bukan sekadar foto biasa), sekaligus merapikan file PDF (menggabungkan PDF dan menghapus halaman tertentu) tanpa terhambat iklan ataupun aplikasi yang berat. Target awal bersifat pemakaian pribadi (*personal tool*), dengan kemungkinan dipublikasikan di kemudian hari apabila benar-benar membantu.

```text
Core Job (Job Story):
When saya sewaktu-waktu perlu mendigitalisasi dokumen fisik atau merapikan file PDF di Android,
I want to memindai dengan hasil berformat dokumen bersih (serta menggabung/menghapus halaman PDF) secara cepat, ringan, dan bebas iklan,
So I can langsung mendapatkan file PDF siap pakai tanpa membuang waktu atau merasa terganggu oleh pop-up iklan.

Dimensi Job:
- Functional: Memindai dokumen dengan efek peningkatan kontras (latar putih bersih, teks jelas), menggabungkan beberapa PDF, dan menghapus halaman PDF secara lokal/offline.
- Emotional: Merasa cepat, tenang, dan terkendali saat mengurus dokumen mendesak (menghindari rasa kesal akibat iklan, antarmuka penuh fitur tak terpakai, dan ukuran aplikasi yang membengkak).
- Social: Mengirimkan berkas digital yang tampak rapi dan profesional (bukan foto gelap/miring atau PDF ber-watermark).

Current Workaround & Struggle:
- Solusi saat ini: Aplikasi scanner populer (CamScanner) untuk hasil berformat dokumen; sementara utilitas PDF (gabung/hapus halaman) diduga dilakukan melalui layanan web/aplikasi terpisah [ASUMSI].
- Friksi / Hambatan: Iklan interstitial/banner yang menghambat waktu saat sedang butuh cepat, aplikasi terasa berat karena fitur berlebih, serta watermark pada versi gratis. Scanner bawaan (seperti Google Drive) dirasakan kurang menonjolkan hasil warna "format dokumen" yang diharapkan.

Bukti: Pengalaman langsung 1 pengguna (Android) + sinyal review publik soal iklan/bloat CamScanner dan iLovePDF
| Yang belum divalidasi: [ASUMSI] frekuensi pastinya per bulan, jenis dokumen utama, alat PDF yang saat ini dipakai untuk merge/delete, serta apakah hasil filter alternatif open-source sudah memadai.
```

---

## 3. Audit 5 Celah Discovery

| Celah | Temuan & Evaluasi Kritis | Status Risiko |
|---|---|---|
| **1. Bukti vs Opini** | Bukti primer masih berasal dari **1 pengguna** (n = 1). Sinyal sekunder dari ulasan publik mengonfirmasi bahwa keluhan iklan agresif, *bloat*, dan *watermark* pada CamScanner serta batas/iklan pada iLovePDF memang nyata di pasar (*Other People's Data*). Namun, belum ada wawancara atau observasi terhadap minimal 5 pengguna lain yang secara independen mengalami kombinasi masalah *scan enhance + merge/delete PDF* dalam satu aplikasi. | **Tinggi** — sampel primer belum cukup untuk keputusan rilis publik. |
| **2. Workaround & *Do-Nothing Test*** | Saat ini pengguna tetap bertahan di CamScanner untuk kebutuhan *scan* (karena hasil warna dokumennya dianggap lebih baik), sehingga ada indikasi *pain* memang dirasakan ketika dipakai. Meski demikian, karena frekuensinya jarang ("tidak sering"), jika masalah ini dibiarkan tanpa membangun aplikasi baru, dampaknya hanya sebatas kesal sesaat — tidak menimbulkan kerugian finansial atau kegagalan kerja kritis (*low-severity friction*). | **Tinggi** — lebih mendekati *nice-to-have / convenience* dibandingkan *urgent painkiller*. |
| **3. Segmen & Non-Target** | **Target awal (hipotesis):** Pengguna Android yang sesekali mengurus dokumen administratif/pribadi, anti-iklan, dan menginginkan utilitas offline ringan tanpa akun. **Non-target awal:** Pengguna korporat/tim kolaborasi, pengguna yang butuh sinkronisasi *cloud* lintas perangkat, e-signature enterprise, atau pengguna iOS. | **Sedang** — masih perlu dipersempit berdasarkan jenis dokumen & frekuensi (misal mahasiswa atau pekerja admin lapangan). |
| **4. *Switching Cost* & Kebiasaan Lama** | Berpindah dari CamScanner sangat mudah secara data jika dokumen tidak dikunci di *cloud*, namun secara kebiasaan dan ekspektasi kualitas hasil (kemampuan *edge detection* dan filter kontras ala *Magic Color*) cukup menantang. Aplikasi baru harus minimal setara dalam kecepatan potong-otomatis dan keterbacaan teks; bila lebih lambat atau buram, pengguna akan kembali ke CamScanner atau mencoba *OSS Document Scanner*. | **Sedang** — ekspektasi kualitas *image processing* tinggi. |
| **5. *Kill Assumptions*** | 1. *Fails if* alternatif gratis tanpa iklan yang sudah ada (**FairScan**, **OSS Document Scanner**, **MakeACopy**, **PDFgear**) ternyata sudah sepenuhnya memuaskan kebutuhan filter dokumen dan *merge/delete* PDF pengguna.<br>2. *Fails if* kualitas *image enhancement* pada implementasi ringan tidak mampu menyamai ketajaman hasil *Magic Color* CamScanner sehingga tidak jadi dipakai sehari-hari.<br>3. *Fails if* beban pembuatan dan perawatan (*maintenance*) aplikasi sendiri lebih mahal daripada frekuensi manfaat penggunaannya yang jarang. | **Tinggi** — ketiga asumsi wajib diuji sebelum komitmen pembangunan penuh. |

---

## 4. Lanskap Kompetitor & Alternatif

Riset sekunder dilakukan terhadap lanskap aplikasi Android per tahun **2026**. Perubahan pasar penting yang ditemukan: **Microsoft Lens** telah resmi dihentikan/pensiun oleh Microsoft pada awal 2026 (*delisted* 9 Januari 2026, dukungan berakhir 9 Februari 2026, fitur *scan* dinonaktifkan 9 Maret 2026).

### 4.1 Table Stakes vs Differentiators

- **Table Stakes (Wajib ada agar dipertimbangkan):**
  - Deteksi tepi kertas (*auto edge detection*) & koreksi perspektif (*crop/deskew*).
  - Filter warna dasar (*Color*, *Grayscale*, *Black & White*, dan peningkatan kontras/penghapus bayangan).
  - Ekspor PDF multi-halaman tanpa *watermark*.
  - Pemrosesan lokal/offline tanpa mewajibkan pembuatan akun.
- **Peluang Diferensiasi (Jika tetap membangun produk sendiri):**
  - **Satu alur ringan (*all-in-one* minimalis):** Menggabungkan *scan enhance* ala *Magic Color* **plus** penggabungan/penghapusan halaman PDF secara instan dalam satu aplikasi kecil tanpa fitur *bloat* (tanpa *cloud upsell*, tanpa modul AI/kolaborasi yang tidak diminta).
  - **Nol iklan & nol pelacak:** Terbebas dari *interstitial*, *banner*, maupun *trial trap*.
  - **UX fokus kecepatan:** Dari buka aplikasi → *scan*/pilih PDF → hasil siap *share* dalam langkah seminimal mungkin.

### 4.2 Matriks Kompetitor

| Dimensi | Target Konsep (Personal Utility) | CamScanner (Free) | Google Drive (ML Kit) | Microsoft Lens | OSS Document Scanner / FairScan / MakeACopy | PDFgear (Android) | iLovePDF (Android Free) |
|---|---|---|---|---|---|---|---|
| **Posisi / Segmen** | Utilitas dokumen Android ringan, lokal, bebas iklan | *Scanner* arus utama + ekosistem *cloud* & bisnis | Pemindai bawaan terintegrasi Google Drive | Dulu *scanner* ringan populer (Microsoft) | *Scanner* open-source, fokus privasi & offline | Editor & pengelola PDF lengkap gratis | Utilitas PDF multi-fungsi (mobile & web) |
| **Status (2026)** | Konsep | Aktif | Aktif | **Pensiun / Nonaktif** (sejak Mar 2026) | Aktif | Aktif | Aktif |
| **Tanpa Iklan** | Ya (target) | Tidak (iklan *full-screen* & *upsell* agresif) | Ya | - | Ya | Ya (tanpa akun & tanpa *watermark*) | Tidak (*banner* & *interstitial* di versi gratis) |
| **Filter "Format Dokumen" / Enhance** | Ya (prioritas utama) | Ya (*Magic Color* dinilai sangat baik) | Ya (sebenarnya ada *auto-enhance*, *grayscale*, B&W, *shadow removal* via ML Kit) | - | Ya (fitur *Enhance* / B&W / kontras & hapus bayangan) | `[ASUMSI]` Fokus utama edit PDF, bukan *scan* sekuat *scanner* khusus | `[ASUMSI]` Fokus konversi & manipulasi PDF |
| **Merge & Hapus Halaman PDF** | Ya (masuk ruang lingkup kandidat) | Terbatas/berbayar di banyak fitur | Tidak fokus di sana | - | `[ASUMSI]` Terbatas pada pengaturan halaman saat *scan* | Ya (lengkap: *merge*, *delete*, *reorder*, *extract*) | Ya (dengan batas jumlah file/tugas di versi gratis) |
| **Ringan & Tanpa *Bloat*** | Ya (target) | Tidak (UI ramai, *cloud*, e-sign, dsb.) | Cukup ringan, tapi terikat ekosistem Drive | - | Ya (khususnya FairScan & MakeACopy) | Menengah (fitur sangat banyak termasuk AI) | Menengah (iklan & dorongan *upgrade* Premium) |
| **Model Biaya** | Gratis (personal) | *Freemium* / Langganan; *watermark* di gratis | Gratis (dengan akun Google) | Dihentikan | Gratis & Open-Source | Gratis (saat ini) | *Freemium* / Langganan Premium |

> **Catatan Fakta Penting:** Berbeda dari persepsi awal, Google Drive Android (yang ditenagai ML Kit Document Scanner) *sebenarnya sudah menyediakan* filter *grayscale*, B&W, serta *auto-enhance* dan penghapusan bayangan. Namun, persepsi bahwa hasilnya "seperti foto biasa" tetap menjadi sinyal UX penting: fitur filter tersebut mungkin kurang menonjol atau kurang agresif dalam memutihkan kertas dibandingkan *Magic Color* CamScanner.

### 4.3 Kesimpulan Strategis Kompetisi
- **Di mana kita kalah (dan sebaiknya tidak bersaing):** Kemampuan kolaborasi *cloud*, e-signature enterprise, konversi multi-format kompleks (Office↔PDF berbasis server), dan *ecosystem lock-in* seperti Google Drive/PDFgear.
- **Di mana peluang berada (bila tetap dibangun):** Mengisi celah **kombinasi ultra-ringan**: *scan* dengan hasil kontras tinggi + gabung/hapus halaman PDF dalam satu aplikasi kecil tanpa iklan, sekaligus menggantikan peran aplikasi *standalone* ringan pasca pensiunnya Microsoft Lens.

---

## 5. Penilaian Kelayakan Masalah (Problem Validation)

Penilaian dilakukan menggunakan 4 dimensi bukti perilaku (skala 1–5).

| Dimensi | Skor | Bukti Pendukung | Catatan Kritis |
|---|---|---|---|
| **Frequency** | **2 / 5** | Pengakuan langsung: "gak sering sih" (diasumsikan bulanan atau kurang `[ASUMSI]`). | Frekuensi jarang menurunkan urgensi penggunaan berulang. |
| **Intensity** | **3 / 5** | Menimbulkan rasa kesal karena menghambat waktu saat sedang butuh cepat ("kadang-kadang kesel sendiri"). | Mengganggu, tetapi masih dapat ditoleransi dan belum menimbulkan kerugian besar. |
| **Existing Workarounds** | **3 / 5** | Tetap memakai CamScanner meski terganggu iklan; untuk gabung/hapus PDF umumnya memakai aplikasi/web terpisah `[ASUMSI]`. | Belum pernah mencoba alternatif gratis bebas iklan yang sudah tersedia (FairScan, OSS Document Scanner, PDFgear). |
| **Willingness to Pay** | **2 / 5** | Keinginan utama adalah menghindari biaya/iklan dengan membuat sendiri; belum ada bukti pengeluaran uang untuk solusi parsial. | Tidak ada sinyal monetisasi untuk pasar publik saat ini. |

**Total Validation Score = `2 × 3 × 3 × 2 = 36`** *(skala 1–625; ambang kuat ≥ 250, perlu riset lanjutan 100–249, lemah < 100)*.

### Interpretasi Jujur (Dua Lensa)
1. **Sebagai produk komersial / rilis publik:** **Lemah (Jangan dibangun sebagai produk komersial sekarang).** Skor 36 menunjukkan masalah ini belum cukup sering, belum cukup menyakitkan, dan sudah memiliki alternatif gratis bebas iklan yang matang.
2. **Sebagai *personal utility* / proyek eksplorasi & portofolio:** **Dapat diterima dalam skala sangat ramping**, dengan syarat *scope* dipotong ketat (tidak memasukkan konversi multi-format file dulu) agar biaya waktu pengerjaan tidak melebihi manfaatnya.

---

## 6. Rencana Validasi Termurah & Pertanyaan Terbuka

Sebelum masuk ke perancangan solusi detail, langkah paling murah (tanpa menulis kode) adalah:

1. **Uji Alternatif yang Ada (1 minggu pemakaian nyata):**
   - Coba **FairScan** atau **OSS Document Scanner** untuk kebutuhan *scan enhance* (lihat apakah kualitasnya sudah setara dengan *Magic Color* CamScanner).
   - Coba **PDFgear** untuk kebutuhan *merge* dan hapus halaman PDF.
   - Catat secara spesifik: *apa saja yang masih terasa lambat, kurang bagus hasilnya, atau kurang pas alurnya?* Hasil catatan inilah yang akan menjadi alasan nyata (*defensible gap*) bila proyek tetap dilanjutkan.
2. **Jika ingin diarahkan ke rilis publik nantinya (Validasi 5 Pengguna):**
   - Lakukan obrolan singkat dengan minimal 5 pengguna Android lain (mahasiswa/pekerja kantoran) tentang kejadian terakhir saat mereka memindai dan menggabung PDF (bukan menanyakan "mau pakai aplikasi saya nggak?").

### Pertanyaan Terbuka
- `[PERTANYAAN]` Apa jenis dokumen yang paling sering dipindai (misal KTP/KK, struk, catatan kuliah, formulir tanda tangan), dan bagaimana ekspektasi kualitas kontras & ukuran file akhirnya?
- `[PERTANYAAN]` Saat ini alat apa yang dipakai untuk menggabungkan atau menghapus halaman PDF, dan apakah pernah mengalami kendala batas ukuran/privasi?
- `[PERTANYAAN]` Apakah arah proyek ini diputuskan sebagai **penggunaan pribadi/eksplorasi & portofolio** (dengan MVP super kecil), atau memang menargetkan **rilis publik** (sehingga wajib validasi tambahan terlebih dahulu)?

---

## 7. Out of Scope

- Penentuan spesifikasi fitur detail, *wireframe*, atau desain antarmuka.
- Pemilihan *tech stack* atau arsitektur aplikasi.
- Konversi berbagai format file (misal Word/Excel/PPT ke PDF atau sebaliknya) — dicatat sebagai ide masa depan `[ASUMSI]` yang belum divalidasi dan berisiko memperberat aplikasi.
- Fitur *cloud sync*, sistem akun/login, kolaborasi tim, OCR berbasis *cloud*, dan monetisasi.
- Dukungan platform iOS.

---

## 8. Lampiran: Sumber Data Sekunder

- **Penghentian Microsoft Lens (2026):** Dokumentasi dukungan resmi Microsoft, Thurrott, TechCrunch, dan PCMag terkait *delisting* (9 Jan 2026), akhir dukungan (9 Feb 2026), dan penonaktifan *scan* (9 Mar 2026).
- **Google Drive & ML Kit Document Scanner API:** Dokumentasi pengembang Google & Google Developers Blog mengenai mode `SCANNER_MODE_BASE_WITH_FILTER` dan `SCANNER_MODE_FULL` (*grayscale*, *auto-enhance*, *shadow removal*).
- **Alternatif Open-Source Android (2026):** Halaman resmi & repositori OSS Document Scanner (Akylas — Google Play/GitHub), MakeACopy (Google Play/GitHub), dan FairScan (`fairscan.org` / Google Play).
- **PDFgear Android:** Halaman resmi `pdfgear.com` dan Google Play Store mengenai fitur *merge*, *delete pages*, bebas iklan, dan tanpa akun.
- **Ulasan Publik CamScanner & iLovePDF:** Rangkuman sentimen pengguna dari Trustpilot, G2, Capterra, dan Google Play Store mengenai keluhan iklan *interstitial*, *bloatware*, *watermark*, serta batasan versi gratis.
