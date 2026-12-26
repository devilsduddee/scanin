<div align="center">
  <img src="assets/logo-design/final/scanin-symbol-color.svg" alt="Logo Scanin" width="96" height="96" />
  <h1>Scanin</h1>
  <p><strong>Aplikasi Android pemindai dokumen &amp; utilitas PDF — 100% offline-first, tanpa iklan, tanpa watermark, tanpa akun.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Platform-Android%207.0%2B%20(API%2024%2B)-112D4E?style=flat-square" alt="Android 7.0+" />
    <img src="https://img.shields.io/badge/Expo-SDK%2054-3F72AF?style=flat-square" alt="Expo SDK 54" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3F72AF?style=flat-square" alt="TypeScript 5.9" />
    <img src="https://img.shields.io/badge/Offline--First-100%25%20Lokal-15803D?style=flat-square" alt="100% Offline" />
  </p>
</div>

---

## Tentang Scanin

**Scanin** adalah aplikasi utilitas Android untuk memindai dokumen fisik menjadi PDF bersih serta merapikan file PDF (**gabung** dan **hapus halaman**) langsung di perangkat — tanpa koneksi internet, tanpa *login*, tanpa iklan layar penuh, dan tanpa *watermark*.

## Kenapa & Untuk Apa Dibuat

Tiga masalah praktis yang memicu pembuatan Scanin:

1. **Iklan, watermark, dan aplikasi terlalu berat.** Banyak aplikasi pemindai populer menyisipkan iklan penuh layar, *upsell* langganan, serta *watermark* pada hasil ekspor gratis saat pengguna hanya butuh memindai cepat.
2. **Alur pengelolaan PDF terpisah.** Untuk hal sesederhana menggabungkan lampiran PDF atau menghapus satu halaman yang salah, pengguna sering terpaksa berpindah ke situs web eksternal yang juga penuh iklan dan mengharuskan unggah file ke server.
3. **Utilitas pribadi & proyek belajar *end-to-end*.** Scanin dibuat sebagai alat produktivitas pribadi yang ringan dan menghormati privasi (seluruh proses berjalan lokal di HP), sekaligus proyek belajar pengembangan aplikasi *mobile* Android menggunakan **Expo + React Native + EAS Build** tanpa Android Studio lokal.

## Fitur Utama (v1)

Aplikasi sengaja dibuat ramping dengan tepat **2 tab navigasi** (`Beranda` dan `Riwayat`):

- **Scan Dokumen (Google ML Kit Document Scanner)**
  - Deteksi tepi otomatis (*auto-crop*), rotasi dasar, dan filter dokumen bersih (*Original*, *Auto-Enhance*, *Grayscale*, *Black & White*).
  - Ringkasan hasil scan berbentuk grid 2 kolom sebelum dikonversi menjadi PDF.
- **Gabung PDF**
  - Satukan 2 atau lebih file PDF lokal secara berurutan menjadi satu berkas baru.
- **Hapus Halaman PDF**
  - Pratinjau *thumbnail* halaman dalam grid 2 kolom, ketuk untuk menandai/membatalkan hapus, dengan penanda visual non-warna (*overlay* gelap + ikon tempat sampah + label **Hapus**).
- **Mode Edit Terpadu dari Riwayat & Preview**
  - **Ubah nama file** langsung dari judul header (tanpa opsi *Ganti File* yang tidak relevan di mode edit).
  - **Tambah Scan** (khusus dokumen sumber `Scan`) atau **Tambah PDF** (khusus dokumen sumber `Gabung`) langsung di grid & bar bawah layar Edit, sambil tetap bisa menghapus halaman yang keliru sebelum menyimpan.
  - Status sumber dokumen (`Scan` / `Gabung`) tetap dipertahankan setelah diedit.
- **Pratinjau PDF (`pdf-preview`)**
  - Tampilan vertikal halaman resolusi tinggi langsung di dalam aplikasi, dengan pintasan *Edit Lagi*, *Gabung*, *Download*, dan *Share*.
- **Ekspor & Simpan ke Folder Pilihan**
  - Penamaan ulang file yang disanitasi otomatis, **Bagikan PDF** lewat *share sheet* Android, dan **Pilih Folder & Simpan** menggunakan *Storage Access Framework* (SAF) agar file benar-benar muncul di File Manager perangkat.
- **Riwayat Lokal (`expo-sqlite`)**
  - Seluruh hasil proses tercatat lokal di perangkat, dengan pengecekan keberadaan file fisik (`"File tidak ditemukan"` bila sudah dihapus di luar aplikasi tanpa menyebabkan *crash*).

### Prinsip & Batas Aman v1

- **Non-destruktif:** File PDF sumber asli milik pengguna tidak pernah ditimpa atau dihapus.
- **Batas memori aman:** Maksimal **30 halaman** dan **25 MB** per proses agar tetap stabil di perangkat Android kelas menengah.
- **Tanpa pelacak & backend:** Tidak ada SDK analitik, iklan, autentikasi, atau unggahan dokumen ke *cloud*.

## Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| **Framework & Routing** | Expo SDK 54 (`expo ~54.0.36`), React Native `0.81.5`, React `19.1.0`, `expo-router ~6.0.24`, TypeScript `~5.9.2` |
| **Build & Dev Client** | `expo-dev-client ~6.0.21` + **EAS Build** (cloud APK, tanpa Android Studio lokal) |
| **Styling & UI** | NativeWind v4 (`nativewind ^4.2.7`, `tailwindcss 3.4.17`), `gluestack-ui v3` (`@gluestack-ui/core`), `@expo/vector-icons` (`Ionicons`), font **Inter** (`@expo-google-fonts/inter`), `react-native-svg` |
| **Animasi** | `react-native-reanimated ~4.1.0` (mendukung *reduce motion*) |
| **Pemindai Dokumen** | `react-native-document-scanner-plugin ^2.0.4` (Google ML Kit Document Scanner) |
| **PDF Engine & Thumbnail** | `pdf-lib ^1.17.1` (pure JS, offline, MIT) & `react-native-pdf-thumbnail ^2.0.0` |
| **File System & Ekspor** | `expo-file-system ~19.0.24` (API modern `File` / `Directory` / `Paths` + SAF folder picker), `expo-document-picker ~14.0.8`, `expo-sharing ~14.0.8` |
| **Database Lokal** | `expo-sqlite ~16.0.10` (`scanin.db`, tabel `history_items` — skema di [`db/schema.sql`](db/schema.sql)) |

## Struktur Proyek

```text
scanin/
├── app/                      # Layar & navigasi (expo-router)
│   ├── (tabs)/
│   │   ├── _layout.tsx       # Navigasi bawah 2 tab: Beranda & Riwayat
│   │   ├── index.tsx         # Beranda
│   │   └── history.tsx       # Daftar riwayat & aksi cepat
│   ├── _layout.tsx           # Root layout, font Inter, ErrorBoundary, LaunchOverlay
│   ├── scan-summary.tsx      # Ringkasan & hapus halaman hasil scan
│   ├── merge-pdf.tsx         # Antrean & penggabungan PDF
│   ├── delete-pages.tsx      # Editor halaman (hapus, rename, tambah scan/PDF)
│   ├── pdf-preview.tsx       # Pratinjau PDF vertikal resolusi tinggi
│   └── export.tsx            # Ubah nama, bagikan, & simpan ke folder pilihan
├── components/               # Komponen UI custom & gluestack-ui
│   └── ui/                   # Komponen gluestack-ui (button, actionsheet, dialog, dll.)
├── services/                 # Logika native/JS terpisah (+ shim *.web.ts untuk preview browser)
│   ├── scannerService.ts
│   ├── pdfService.ts
│   ├── pdfThumbnailService.ts
│   ├── fileService.ts
│   └── historyService.ts
├── lib/                      # Konstanta, mapping error, sanitasi nama file, safe bottom layout
├── types/                    # Definisi interface TypeScript
├── db/
│   └── schema.sql            # Skema SQLite history_items
└── assets/
    ├── images/               # Ikon launcher, adaptive icon, splash screen, favicon
    └── logo-design/final/    # Master SVG & panduan brand logo Scanin
```

## Menjalankan Secara Lokal

> **Catatan:** Modul native (`react-native-document-scanner-plugin` dan `react-native-pdf-thumbnail`) **tidak berjalan** di Expo Go standar. Gunakan **EAS Development Build** (`expo-dev-client`) untuk pengujian penuh di HP Android fisik.

### 1. Instal dependensi

```bash
npm install
```

### 2. Build Development Client Android (sekali di cloud)

```bash
npx eas-cli build --platform android --profile development
```

Instal APK hasilnya di HP Android (API 24+ dengan Google Play Services aktif).

### 3. Jalankan Metro Bundler

```bash
npx expo start --dev-client -c
```

Scan QR yang muncul dari aplikasi **Scanin (dev client)** di HP. Untuk *preview* tata letak cepat di browser (tanpa kamera ML Kit & SQLite native):

```bash
npx expo start --web -c
```

### 4. Pemeriksaan Kode & Build APK Rilis Internal

```bash
npx tsc --noEmit
npx expo lint
npx eas-cli build --platform android --profile preview
```

## Palet Warna

Scanin dikunci ke satu palet terang bernuansa kertas hangat agar konsisten di semua perangkat:

| Token | Hex | Kegunaan |
| --- | --- | --- |
| Background | `#F9F7F7` | Latar utama layar |
| Card | `#FFFFFF` | Permukaan kartu, header, & modal |
| Muted | `#DBE2EF` | Chip, info bar, & latar ikon |
| Border | `#C7D2E4` | Garis pemisah tipis |
| Primary / Text | `#112D4E` | Teks utama, kartu hero, & splash screen |
| Secondary Text | `#4A6282` | Teks pendukung & metadata |
| Accent / CTA | `#3F72AF` | Tombol aksi utama & tab aktif |

## Dokumentasi

- [`docs/04-prd.md`](docs/04-prd.md) — Kebutuhan produk & kriteria penerimaan (FR-01 s.d. FR-09)
- [`docs/05-design.md`](docs/05-design.md) — Sistem desain & aksesibilitas
- [`docs/06-spec.md`](docs/06-spec.md) — Spesifikasi teknis & kontrak modul
- [`assets/logo-design/BRAND-GUIDELINES.md`](assets/logo-design/BRAND-GUIDELINES.md) — Panduan penggunaan logo Scanin
- [`SETUP.md`](SETUP.md) — Catatan setup awal proyek
