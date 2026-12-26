# Design System & Panduan UI/UX — Scanin

| Metadata | Keterangan |
|---|---|
| **Versi** | 1.2 |
| **Tanggal** | 2026-12-25 |
| **Status** | Approved |
| **Penulis** | Tim Produk |
| **Referensi** | [project-context.md](./project-context.md), [03-scope.md](./03-scope.md), [04-prd.md](./04-prd.md) |

---

## 1. TL;DR

Dokumen ini menetapkan arah visual, *design tokens*, arsitektur layar, pemetaan komponen **NativeWind + gluestack-ui**, serta standar aksesibilitas/UX untuk aplikasi Android **Scanin** v1. Gaya visual mengusung **Utilitarian Minimalism** dengan palet *kertas hangat + biru tinta* (**`#F9F7F7`**, **`#DBE2EF`**, **`#3F72AF`**, **`#112D4E`**) agar terasa tenang, lugas, fungsional, dan kontras total dengan antarmuka pemindai beriklan yang penuh distraksi. Seluruh pasangan teks dan aksi utama telah lolos uji kontras WCAG AA/AAA (`4.64:1` hingga `13.91:1`), dengan area sentuh minimal **48×48 dp**, *safe area* sistem, *feedback loading* jelas, pesan error persisten, dan ikon vektor seragam tanpa emoji.

---

## 2. Arah Visual & Prinsip Desain

- **Gaya Utama:** *Utilitarian Minimalism* (fungsional murni, variansi rendah `3/10`, kepadatan standar `5/10`, nol dekorasi tak perlu).
- **Atmosfer:** Bersih, tenang, lugas, seperti alat kerja kertas & tinta yang bisa diandalkan dalam hitungan detik.
- **4 Prinsip UX Scanin:**
  1. **Dua Ketukan ke Tugas Utama:** Beranda hanya menampilkan dua jalur jelas (*Scan Dokumen* dan *Kelola PDF*).
  2. **Zero Distraction:** Tidak ada banner, *upsell*, *badge* promo, ilustrasi berat, atau menu tersembunyi yang tidak mendukung alur inti v1.
  3. **Dokumen Adalah Fokus:** Latar hangat lembut (`#F9F7F7`) dan permukaan kartu putih (`#FFFFFF`) memberi ruang bersih bagi *thumbnail* dokumen; aksen biru (`#3F72AF`) dikhususkan untuk aksi primer.
  4. **Jelas Saat Gagal & Saat Memproses:** Tidak ada antarmuka yang tampak beku atau error yang hilang terlalu cepat sebelum terbaca.

---

## 3. Design Tokens (*Siap Pakai ke NativeWind / gluestack-ui*)

### 3.1 Palet Warna Semantik (Light & Dark Mode)

> Mode tampilan mengikuti pengaturan sistem Android (*System Light/Dark*) tanpa halaman *settings* khusus di v1.

| Token Semantik | Light Mode (Utama) | Dark Mode | Peran Penggunaan & Verifikasi Kontras |
|---|---|---|---|
| `background` | `#F9F7F7` | `#0D1B2E` | Latar belakang utama seluruh layar (*warm paper off-white*) |
| `card` / `surface` | `#FFFFFF` | `#15253D` | Permukaan kartu aksi, daftar berkas PDF, container thumbnail |
| `foreground` | `#112D4E` | `#F9F7F7` | Teks judul & teks utama (**`13.04:1`** di `#F9F7F7`, **`13.91:1`** di `#FFFFFF` — AAA) |
| `muted-foreground` | `#4A6282` | `#CBD5E1` | Teks deskripsi & metadata halaman/MB (**`5.85:1`** di `#F9F7F7` — AA) |
| `primary` | `#112D4E` | `#DBE2EF` | Teks penekanan kuat, ikon netral utama, judul *App Bar* |
| `on-primary` | `#F9F7F7` | `#112D4E` | Teks/ikon di atas warna `primary` (**`13.04:1`** — AAA) |
| `accent` (CTA) | `#3F72AF` | `#5B8EC9` | Tombol aksi utama (*Scan Dokumen*, *Simpan PDF*, *Bagikan*); link aksi (`4.64:1`–`4.96:1` — AA) |
| `on-accent` | `#FFFFFF` | `#0D1B2E` | Teks/ikon di atas tombol CTA (`#FFFFFF` di `#3F72AF` = **`4.96:1`** — AA) |
| `muted` | `#DBE2EF` | `#1E3554` | Latar lembut *chip* status, banner info, *placeholder* thumbnail (teks `#112D4E` = **`10.69:1`** — AAA) |
| `border` | `#C7D2E4` | `#2B466B` | Garis pemisah tipis `1 dp` dan *outline* kartu (jelas di kedua mode) |
| `destructive` | `#DC2626` | `#EF4444` | Penanda halaman yang akan dihapus, tombol batal/hapus item |
| `on-destructive` | `#FFFFFF` | `#FFFFFF` | Teks/ikon di atas warna `destructive` |
| `success` | `#15803D` | `#22C55E` | Konfirmasi non-kritis berhasil disimpan/dibagikan |
| `warning` | `#B45309` | `#F59E0B` | Peringatan mendekati batas aman 30 halaman / ±25 MB |

> **Aturan Penggunaan Kontras:** Hindari menaruh **teks kecil (`body-sm`/`caption`)** berwarna `#3F72AF` di atas latar `#DBE2EF` (rasio `3.81:1`, hanya aman untuk ikon/elemen UI besar `≥ 3:1`). Gunakan teks `#112D4E` di atas `#DBE2EF` (`10.69:1`).

### 3.2 Tipografi (*Inter* atau *System Sans-Serif Fallback*)

- **Font utama:** `Inter` (dimuat via `@expo-google-fonts/inter`, dengan *fallback* font sistem Android `sans-serif` bila belum termuat).
- **Skala Tipografi (skala ramah *Dynamic Type* Android):**

| Token | Ukuran | Weight | Line Height | Penggunaan |
|---|---|---|---|---|
| `title-lg` | `24 sp` | `700 (Bold)` | `32 sp` | Nama aplikasi di Beranda |
| `title-md` | `18 sp` | `600 (SemiBold)` | `26 sp` | Judul layar (*App Bar*), judul kartu utama |
| `body` | `16 sp` | `400 (Regular)` | `24 sp` | Teks utama, deskripsi singkat, input nama file |
| `body-sm` | `14 sp` | `500 (Medium)` | `20 sp` | Label tombol sekunder, metadata jumlah halaman/MB |
| `caption` | `12 sp` | `500 (Medium)` | `16 sp` | Nomor halaman thumbnail, teks bantu batas file |

> **Aturan:** Tidak ada teks isi penting di bawah `12 sp` (batas minimal label kecil). Jangan mengunci tinggi kontainer teks (`h-10` tetap) agar tidak terpotong saat pengguna memperbesar ukuran huruf sistem Android.

### 3.3 Spacing, Radius & Elevasi (Ritme 4/8 dp)

- **Spacing:** `4`, `8`, `12`, `16` (gutter layar default), `24` (jarak antar bagian), `32`, `48` (tinggi minimal tombol utama).
- **Border Radius:** `8 dp` (*badge*, *thumbnail*), `12 dp` (tombol, *input*), `16 dp` (kartu aksi utama, *modal/dialog*).
- **Elevasi:** Utamakan **border 1 dp (`border-border`) + kontras permukaan** dibandingkan bayangan tebal/kompleks (*flat & crisp*).
- **Ukuran Ikon (Seragam `@expo/vector-icons` — keluarga `Ionicons` atau `Feather`):**
  - `icon-sm`: `18 dp` (badge/status kecil)
  - `icon-md`: `24 dp` (ikon header, tombol, kartu)
  - `icon-lg`: `32 dp` (ikon utama kartu Beranda & *empty state*)
  - **Larangan:** Jangan memakai emoji sebagai ikon navigasi maupun status.

---

## 4. Peta Layar & Alur Navigasi (v1)

Aplikasi memiliki **Bottom Navigation Bar minimalis berisi tepat 2 tab** (**`Beranda`** dan **`Riwayat`**) serta 4 layar alur kerja (*push stack* tanpa bottom tab agar ruang pratinjau dokumen tetap lega).

```mermaid
flowchart LR
    subgraph TABS["Navigasi Bawah (2 Tab)"]
        Home["1. Beranda\n(Scan / Kelola PDF)"]
        History["6. Riwayat\n(Semua File Diproses)"]
    end

    Scanner["Kamera & Filter\n(UI Bawaan ML Kit)"]
    ScanSummary["2. Ringkasan Scan\n(Pratinjau & Hapus)"]
    PdfMenu["Actionsheet:\nPilih Aksi PDF"]
    Merge["3. Gabung PDF\n(Antrean 2+ File)"]
    DeletePages["4. Hapus Halaman\n(Grid Thumbnail)"]
    Export["5. Simpan & Bagikan\n(Ubah Nama & Share)"]

    Home -->|"Tap Scan Dokumen"| Scanner
    Scanner -->|"Selesai"| ScanSummary
    ScanSummary -->|"Tambah Halaman"| Scanner
    ScanSummary -->|"Simpan / Bagikan"| Export

    Home -->|"Tap Kelola PDF"| PdfMenu
    PdfMenu -->|"Gabung PDF"| Merge
    PdfMenu -->|"Hapus Halaman PDF"| DeletePages

    Merge -->|"Gabungkan PDF"| Export
    DeletePages -->|"Simpan PDF Baru"| Export
    Export -->|"Simpan ke Riwayat"| History
    Export -->|"Selesai → Beranda"| Home
```

> **Aturan Bottom Bar:** Tab aktif memakai warna **`#3F72AF`** (ikon + label tegas) dan tab nonaktif **`#4A6282`** di atas permukaan **`#FFFFFF`** dengan garis pemisah tipis **`#C7D2E4`**. Tinggi area tap nyaman ≥ **56–64 dp** dengan *safe area* bawah untuk *gesture bar* Android.

---

## 5. Spesifikasi Tata Letak per Layar

### Layar 1 — Beranda (*FR-01*)
- **Header:** Nama merek **Scanin** (kiri) + subtitle singkat `"Dokumen rapi, tanpa iklan."` (tidak ada ikon lonceng/promo/profil).
- **Area Utama (2 Kartu Aksi Besar, vertikal, penuh lebar dengan padding 16 dp):**
  1. **Kartu Utama (`accent` subtle / menonjol):** Ikon kamera + **"Scan Dokumen"** — deskripsi `"Auto-crop & filter dokumen bersih"`.
  2. **Kartu Sekunder (`card` + `border`):** Ikon tumpukan dokumen + **"Kelola PDF"** — deskripsi `"Gabung berkas atau hapus halaman"`.
- **Footer Halus (tengah bawah):** Indikator status kepercayaan singkat (*ikon gembok kecil + `"100% offline • Tanpa watermark"`*).

### Layar 2 — Ringkasan Hasil Scan (*FR-02, FR-03, FR-04*)
- **Top Bar:** Kembali + judul `"Hasil Scan (N halaman)"` + aksi teks `"+ Scan Lagi"`.
- **Konten:** Grid 2 kolom (`FlatList`) menampilkan pratinjau halaman hasil *scan/filter* dari ML Kit, nomor halaman, dan tombol ikon hapus (*hitSlop* memadai, minimal 48 dp) per halaman.
- **Sticky Bottom Bar (di atas *system gesture bar*):** Tombol utama penuh **"Simpan & Bagikan PDF"** (nonaktif apabila halaman = 0).

### Layar 3 — Gabung PDF (*FR-05, FR-06*)
- **Top Bar:** Kembali + judul `"Gabung PDF"`.
- **Banner Info Ringkas:** `"Maksimal 30 halaman total / ±25 MB • File asli tidak berubah"`.
- **Daftar Antrean (`FlatList`):**
  - *Empty state:* Ilustrasi ikon dokumen vektor + teks `"Belum ada PDF dipilih"` + tombol `"+ Pilih PDF"`.
  - *Item baris:* Nomor urut (`1`, `2`, ...), nama file (maks. 2 baris *ellipsis*), info `"{N} hal • {X} MB"`, dan tombol ikon hapus dari antrean (`48×48 dp`).
- **Pesan Error Persisten (jika gagal impor):** Muncul sebagai kotak peringatan *inline* di atas daftar (mis. file ber-password/rusak/melebihi batas) hingga ditutup atau diperbaiki — **bukan** *toast* yang hilang sendiri.
- **Sticky Bottom Bar:** Tombol sekunder `"+ Tambah PDF"` + tombol utama **"Gabungkan PDF"** (aktif hanya jika ≥ 2 PDF valid).

### Layar 4 — Hapus Halaman PDF (*FR-05, FR-07*)
- **Top Bar:** Kembali + judul nama file singkat + tombol `"Ganti File"`.
- **Bar Status Seleksi:** `"N halaman dipilih untuk dihapus • Sisa M halaman"`.
- **Grid Pratinjau (`FlatList` 2 kolom, *lazy rendering*):**
  - Setiap sel menampilkan *thumbnail* halaman (rasio A4, latar `muted` saat memuat), nomor halaman di sudut bawah, dan indikator status seleksi.
  - **Aturan Aksesibilitas (warna bukan satu-satunya penanda):** Halaman yang ditandai hapus menampilkan (1) *overlay* gelap tipis, (2) ikon tempat sampah/silang jelas + teks `"Hapus"`, dan (3) *border* merah `2 dp` (`destructive`).
- **Error / Peringatan:** Jika pengguna mencoba menandai halaman terakhir sehingga sisa = 0, tampilkan pesan *inline* jelas `"Minimal 1 halaman harus tersisa"` dan nonaktifkan tombol simpan.
- **Sticky Bottom Bar:** Tombol utama **"Simpan PDF Baru (M hal)"**.

### Layar 5 — Ekspor, Ubah Nama & Bagikan (*FR-08*)
- **Konten Tengah:** Ikon centang hijau (`success`) + judul `"PDF Siap Digunakan"` + ringkasan metadata (`"{N} halaman • {X} MB • Tanpa watermark"`).
- **Input Nama File:** Label terlihat jelas `"Nama file"`, field `Input` berisi default stempel waktu (`Scanin_2026-12-25_2210`), ekstensi `.pdf` terkunci di sisi kanan sebagai teks bantu + pesan validasi *inline* jika kosong/karakter ilegal.
- **Aksi Vertikal (jarak 12 dp):**
  1. Tombol CTA Utama (`accent`): **"Bagikan PDF"** *(membuka Android Share Sheet)*.
  2. Tombol Sekunder (`outline`): **"Simpan ke Perangkat"**.
  3. Tombol Teks (`link`): **"Kembali ke Beranda"**.

### Layar 6 — Riwayat (*Tab ke-2, FR-09*)
- **Top Bar:** Judul **`Riwayat`** + subtitle ringkas `"Semua berkas yang diproses di Scanin"`.
- **Empty State:** Ikon dokumen vektor (`#4A6282`) + teks `"Belum ada riwayat dokumen"` + penjelasan singkat `"Hasil scan, gabung, dan hapus halaman akan muncul di sini."` + tombol aksi **`Scan Dokumen`**.
- **Daftar Berkas (`FlatList` vertikal, urutan terbaru di atas):**
  - Setiap kartu menampilkan:
    - **Nama file** (maks. 2 baris *ellipsis*, `#112D4E`).
    - **Badge jenis fitur** (`Scan` / `Gabung` / `Hapus` di atas latar `#DBE2EF` dengan teks `#112D4E` agar kontras AAA).
    - **Metadata:** `"{N} hal • {X} MB • {tanggal}"` (`#4A6282`).
    - **Aksi ikon (`≥ 48×48 dp`):** **Bagikan** (Share Sheet) dan **Hapus** (buka `AlertDialog` konfirmasi).
- **Status File Hilang:** Jika file fisik telah dihapus di luar aplikasi, tampilkan indikator teks `"File tidak ditemukan"` (ikon peringatan + badge *destructive* halus), nonaktifkan tombol **Bagikan**, dan izinkan pengguna menghapus entri dari Riwayat.

---

## 6. Pemetaan Komponen (*gluestack-ui* + *NativeWind*)

Sesuai prinsip menggunakan library siap pakai dan menghindari pembuatan komponen dasar dari nol:

| Kebutuhan UI | Komponen `gluestack-ui` / Bawaan | Catatan Implementasi |
|---|---|---|
| Tombol aksi utama/sekunder/destruktif | `Button`, `ButtonText`, `ButtonIcon`, `ButtonSpinner` | Tinggi min. `48 dp`, *disabled state* eksplisit |
| Kartu Beranda & baris item antrean | `Box` / `Card` (via `Pressable` untuk kartu interaktif) | Tambahkan `accessibilityRole="button"` & `accessibilityLabel` |
| Pilihan cepat *Gabung PDF* vs *Hapus Halaman* | `Actionsheet` | Muncul halus dari bawah saat tap *Kelola PDF* |
| Konfirmasi batal / kembali saat ada perubahan | `AlertDialog` | Mencegah kehilangan sesi *scan* secara tidak sengaja |
| Input nama file & validasi | `FormControl`, `Input`, `FormControlLabel`, `FormControlError` | Label selalu terlihat (bukan *placeholder* saja) |
| Badge nomor halaman / label `"Hapus"` | `Badge`, `BadgeText` | Kontras tinggi di kedua mode tema |
| Indikator proses > 300 ms | `Spinner` / `Progress` + `Modal` ringan non-dismissible saat *merge* | Mencegah ketukan ganda saat file sedang ditulis |
| Konfirmasi ringan non-kritis (*"Tersimpan"*) | `Toast` | **Hanya** untuk sukses ringan; error wajib persisten *inline* / `AlertDialog` |
| Daftar PDF & grid thumbnail | `FlatList` (`react-native`) | Wajib virtualisasi agar lancar hingga 30 halaman |
| Ikon vektor | `@expo/vector-icons` (`Ionicons` / `Feather`) | Satu keluarga ikon konsisten, *stroke* seragam |

---

## 7. Standar Aksesibilitas, Interaksi & Checklist Kualitas

- **Touch Target Android:** Seluruh tombol, kartu interaktif, dan tombol hapus ikon wajib memiliki area sentuh **≥ 48×48 dp** (gunakan `hitSlop` bila visual ikon lebih kecil).
- **Feedback Sentuhan:** Berikan respons visual tekan (*pressed opacity / ripple*) dalam **80–150 ms** tanpa mengubah ukuran layout (*layout shift*).
- **Safe Area & Sticky Bars:** Gunakan `react-native-safe-area-context` pada seluruh layar agar konten tidak tertutup *notch*, *status bar*, maupun *gesture bar*; beri `paddingBottom` pada `FlatList` agar item terakhir tidak tertutup *sticky bottom bar*.
- **Error Persisten:** Pesan gagal impor PDF, file ber-password, penyimpanan penuh, atau izin kamera ditolak **MUST** tetap terlihat sampai ditutup pengguna atau masalah diselesaikan.
- **Indikator Non-Warna:** Status "ditandai hapus" dan "validasi error" wajib disertai ikon + teks, bukan warna semata.
- **Perilaku Animasi:** Transisi standar dan halus; hormati preferensi *reduced motion* perangkat bila tersedia.
- **Screen Reader (`TalkBack`):** Setiap tombol ikon murni wajib memiliki `accessibilityLabel` deskriptif (mis. `"Hapus halaman 3 dari antrean"`), sementara ikon dekoratif di samping teks disembunyikan dari *accessibility tree*.

### Checklist Verifikasi Sebelum Rilis v1
- [ ] Diuji di layar HP kecil (±360–375 dp lebar) dan saat ukuran huruf sistem diperbesar (*Dynamic Type*).
- [ ] Kontras teks utama & sekunder ≥ 4.5:1 di **Light Mode** maupun **Dark Mode** secara terpisah.
- [ ] Tidak ada emoji sebagai ikon fungsional; seluruh ikon berasal dari satu keluarga vektor.
- [ ] Seluruh area sentuh ≥ 48 dp & jarak antar tombol ≥ 8 dp.
- [ ] Tidak ada konten daftar tertutup *sticky bottom bar* atau area sistem Android.
- [ ] Seluruh *error state* (izin kamera ditolak, file rusak/ber-password, melebihi 30 hal / 25 MB, hapus semua halaman) tampil jelas dan tidak *auto-dismiss*.

---

## 8. Panduan Microcopy (Bahasa Indonesia Ringkas & Jelas)

| Situasi | Copy UI | Hindari |
|---|---|---|
| Izin kamera ditolak | `"Izin kamera diperlukan untuk memindai dokumen. Aktifkan di Pengaturan HP."` | `"Error: CAMERA_PERMISSION_DENIED"` |
| File PDF ber-password | `"File ini terkunci password. Scanin v1 belum mendukung PDF terenkripsi."` | `"Failed to parse PDF object"` |
| Melebihi batas halaman/ukuran | `"Batas aman v1 maksimal 30 halaman atau 25 MB per proses agar aplikasi tetap ringan."` | `"Out of memory risk"` |
| Semua halaman ditandai hapus | `"Minimal 1 halaman harus tersisa untuk menyimpan PDF."` | `"Invalid selection"` |
| Proses penggabungan berjalan | `"Menggabungkan dokumen… Mohon tunggu sebentar."` | `"Loading..."` |
| Berhasil simpan lokal | `"Tersimpan! File asli tetap aman."` | `"Operation succeeded"` |

---

## 9. Assumptions, Risks & Open Questions

- `[ASUMSI]` *Light Mode* menjadi tampilan utama pemakaian harian, dengan token *Dark Mode* mengikuti sistem Android agar nyaman dipakai di kondisi minim cahaya.
- `[ASUMSI]` Tampilan layar kamera, *crop*, dan pemilihan filter (*Original / Auto-Enhance / Grayscale / B&W*) akan langsung menggunakan antarmuka bawaan **Google ML Kit Document Scanner** sehingga menjaga kesederhanaan dan konsistensi dengan perilaku *scanner* Android modern.
- `[RISIKO]` Antarmuka bawaan ML Kit tidak dapat di-*theme* sepenuhnya mengikuti warna *accent* Scanin → diterima sebagai *trade-off* wajar demi kecepatan pengerjaan 2 minggu dan kualitas *crop/filter* yang stabil.
- `[PERTANYAAN]` Apakah ikon *launcher* aplikasi ingin memakai konsep huruf **S** geometris di atas bidang biru/slate, atau ikon kertas terlipat minimalis? *(Dapat dibuat saat build/polish akhir v1.)*

---

## 10. Out of Scope

- Pembuatan prototipe interaktif Figma *high-fidelity*.
- Rancangan antarmuka fitur **v1.1** (kanvas/foto *crop* **TTD Visual Kertas Putih**, *drag-and-drop reorder*, *Share-to-App*).
- Toggle tema manual (*Light/Dark switcher*) dan halaman *Settings* terpisah.
- Desain aset pemasaran Play Store (*screenshots*, *feature graphic*).

---

## 11. Changelog

| Versi | Tanggal | Perubahan | Alasan |
|---|---|---|---|
| 1.0 | 2026-12-25 | Draf awal *design system*, 5 layar inti, pemetaan **NativeWind + gluestack-ui**, dan checklist aksesibilitas Android. | Penentuan arah desain awal setelah persetujuan PRD. |
| 1.1 | 2026-12-25 | Menetapkan gaya **Utilitarian Minimalism** dengan palet **`#F9F7F7` / `#DBE2EF` / `#3F72AF` / `#112D4E`** beserta verifikasi rasio kontras WCAG AA/AAA dan catatan `#3F72AF` di `#DBE2EF`. Status dinaikkan ke `Approved`. | Penyelarasan identitas visual pilihan produk yang lebih tenang, hangat, dan fungsional. |
| 1.2 | 2026-12-25 | Menambahkan **Bottom Navigation Bar 2 tab (`Beranda` & `Riwayat`)** serta spesifikasi **Layar 6 — Riwayat** (termasuk *empty state* dan status file hilang). | Menyelaraskan rancangan navigasi dengan penambahan `FR-09`. |
