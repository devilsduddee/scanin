<div align="center">
  <img src="assets/logo-design/final/scanin-symbol-color.svg" alt="Logo Scanin" width="96" height="96" />
  <h1>Scanin</h1>
  <p>Pemindai dokumen dan utilitas PDF untuk Android yang berjalan lokal di perangkat, bebas iklan dan watermark.</p>

  <p>
    <img src="https://img.shields.io/badge/Android-7.0%2B%20(API%2024%2B)-112D4E?style=flat-square" alt="Android 7.0+" />
    <img src="https://img.shields.io/badge/Expo-SDK%2054-3F72AF?style=flat-square" alt="Expo SDK 54" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3F72AF?style=flat-square" alt="TypeScript 5.9" />
    <img src="https://img.shields.io/badge/Offline-Lokal%20100%25-15803D?style=flat-square" alt="100% Offline" />
  </p>
</div>

Scanin memindai dokumen fisik menjadi file PDF dan merapikan PDF (menggabungkan file dan menghapus halaman) langsung di HP Android. Aplikasi ini tidak memakai login, tidak terhubung ke server, dan tidak menempelkan watermark pada hasil ekspor.

## Kenapa aplikasi ini dibuat

Sebagian besar aplikasi scanner populer menyisipkan iklan penuh layar, layar promosi langganan, dan watermark pada hasil gratis. Di sisi lain, kebutuhan sederhana seperti menggabungkan dua file PDF atau membuang satu halaman yang salah sering memaksa pengguna membuka situs web lain yang juga beriklan dan meminta file diunggah ke server.

Scanin dibuat sebagai utilitas pribadi untuk menyatukan alur itu dalam satu aplikasi kecil yang berjalan sepenuhnya di perangkat. Proyek ini juga dipakai sebagai latihan membangun aplikasi Android dari awal sampai terpasang di HP fisik menggunakan Expo, React Native, dan EAS Build tanpa memasang Android Studio secara lokal.

## Fitur v1

Navigasi bawah hanya berisi dua tab: **Beranda** dan **Riwayat**.

- Memindai dokumen lewat Google ML Kit Document Scanner dengan deteksi tepi otomatis, rotasi dasar, serta filter `Original`, `Auto-Enhance`, `Grayscale`, dan `Black & White`.
- Memeriksa hasil scan dalam grid 2 kolom sebelum mengubahnya menjadi PDF.
- Menggabungkan dua atau lebih file PDF lokal secara berurutan menjadi berkas baru.
- Menghapus halaman PDF lewat pratinjau grid 2 kolom. Halaman yang ditandai hapus menampilkan overlay gelap, border merah, ikon tempat sampah, dan label `Hapus`.
- Mengedit ulang file dari Riwayat atau Preview: mengubah nama file langsung dari judul header, menambah halaman scan untuk dokumen bersumber `Scan`, atau menambah file PDF untuk dokumen bersumber `Gabung` sambil tetap bisa menghapus halaman yang keliru.
- Membuka pratinjau PDF vertikal di dalam aplikasi lengkap dengan tombol `Edit Lagi`, `Gabung`, `Download`, dan `Share`.
- Mengekspor PDF melalui menu berbagi Android atau menyimpannya ke folder pilihan pengguna lewat Storage Access Framework (SAF) agar berkas muncul di File Manager.
- Mencatat riwayat lokal di SQLite (`expo-sqlite`). Jika berkas fisik sudah dihapus di luar aplikasi, entri menampilkan `File tidak ditemukan` dan tombol bagikan dinonaktifkan tanpa membuat aplikasi crash.

File PDF sumber asli milik pengguna tidak pernah ditimpa atau dihapus. Setiap proses dibatasi maksimal 30 halaman dan 25 MB agar penggunaan memori tetap aman di perangkat Android kelas menengah.

## Tech stack

| Lapisan | Teknologi |
| --- | --- |
| Framework dan navigasi | Expo SDK 54 (`expo ~54.0.36`), React Native `0.81.5`, React `19.1.0`, `expo-router ~6.0.24`, TypeScript `~5.9.2` |
| Build | `expo-dev-client ~6.0.21` dan EAS Build (APK di cloud, tanpa Android Studio lokal) |
| Styling dan UI | NativeWind v4 (`nativewind ^4.2.7`, `tailwindcss 3.4.17`), `gluestack-ui v3` (`@gluestack-ui/core`), `@expo/vector-icons` (`Ionicons`), font Inter (`@expo-google-fonts/inter`), `react-native-svg` |
| Animasi | `react-native-reanimated ~4.1.0` (menghormati pengaturan reduce motion) |
| Pemindai dokumen | `react-native-document-scanner-plugin ^2.0.4` (Google ML Kit Document Scanner) |
| PDF dan thumbnail | `pdf-lib ^1.17.1` dan `react-native-pdf-thumbnail ^2.0.0` |
| File system dan ekspor | `expo-file-system ~19.0.24` (API `File`, `Directory`, `Paths`, dan folder picker SAF), `expo-document-picker ~14.0.8`, `expo-sharing ~14.0.8` |
| Database lokal | `expo-sqlite ~16.0.10` (`scanin.db`, skema tabel `history_items` di [`db/schema.sql`](db/schema.sql)) |

## Struktur proyek

```text
scanin/
├── app/                      # Layar dan navigasi (expo-router)
│   ├── (tabs)/
│   │   ├── _layout.tsx       # Navigasi bawah 2 tab: Beranda dan Riwayat
│   │   ├── index.tsx         # Beranda
│   │   └── history.tsx       # Daftar riwayat dan aksi cepat
│   ├── _layout.tsx           # Root layout, font Inter, ErrorBoundary, LaunchOverlay
│   ├── scan-summary.tsx      # Ringkasan dan hapus halaman hasil scan
│   ├── merge-pdf.tsx         # Antrean dan penggabungan PDF
│   ├── delete-pages.tsx      # Editor halaman (hapus, ubah nama, tambah scan/PDF)
│   ├── pdf-preview.tsx       # Pratinjau PDF vertikal resolusi tinggi
│   └── export.tsx            # Ubah nama, bagikan, dan simpan ke folder pilihan
├── components/               # Komponen UI custom dan gluestack-ui
│   └── ui/                   # Komponen gluestack-ui (button, actionsheet, dialog, dll.)
├── services/                 # Logika file, PDF, scanner, dan SQLite (+ shim *.web.ts)
│   ├── scannerService.ts
│   ├── pdfService.ts
│   ├── pdfThumbnailService.ts
│   ├── fileService.ts
│   └── historyService.ts
├── lib/                      # Konstanta, mapping error, sanitasi nama file, safe bottom layout
├── types/                    # Interface TypeScript
├── db/
│   └── schema.sql            # Skema SQLite history_items
└── assets/
    ├── images/               # Ikon launcher, adaptive icon, splash screen, favicon
    └── logo-design/final/    # Master SVG dan panduan logo Scanin
```

## Menjalankan proyek

Modul native (`react-native-document-scanner-plugin` dan `react-native-pdf-thumbnail`) tidak berjalan di Expo Go standar. Pengujian penuh di HP Android fisik memakai EAS Development Build (`expo-dev-client`).

Pasang dependensi terlebih dahulu:

```bash
npm install
```

Build development client Android di cloud (cukup sekali, atau saat ada perubahan modul native):

```bash
npx eas-cli build --platform android --profile development
```

Pasang APK hasilnya di HP Android API 24+ dengan Google Play Services aktif, lalu jalankan Metro Bundler:

```bash
npx expo start --dev-client -c
```

Scan QR yang muncul lewat aplikasi Scanin (dev client) di HP. Untuk mengecek tata letak cepat di browser tanpa kamera ML Kit dan SQLite native, jalankan:

```bash
npx expo start --web -c
```

Pemeriksaan tipe, lint, dan build APK rilis internal:

```bash
npx tsc --noEmit
npx expo lint
npx eas-cli build --platform android --profile preview
```

## Palet warna

Scanin memakai satu palet terang bernuansa kertas hangat tanpa sakelar tema manual.

| Token | Hex | Kegunaan |
| --- | --- | --- |
| Background | `#F9F7F7` | Latar utama layar |
| Card | `#FFFFFF` | Kartu, header, dan modal |
| Muted | `#DBE2EF` | Chip, info bar, dan latar ikon |
| Border | `#C7D2E4` | Garis pemisah tipis |
| Primary / Text | `#112D4E` | Teks utama, kartu hero, dan splash screen |
| Secondary Text | `#4A6282` | Teks pendukung dan metadata |
| Accent / CTA | `#3F72AF` | Tombol aksi utama dan tab aktif |

## Dokumentasi

- [`docs/04-prd.md`](docs/04-prd.md): kebutuhan produk dan kriteria penerimaan (FR-01 s.d. FR-09)
- [`docs/05-design.md`](docs/05-design.md): sistem desain dan aksesibilitas
- [`docs/06-spec.md`](docs/06-spec.md): spesifikasi teknis dan kontrak modul
- [`assets/logo-design/BRAND-GUIDELINES.md`](assets/logo-design/BRAND-GUIDELINES.md): panduan penggunaan logo Scanin
- [`SETUP.md`](SETUP.md): catatan setup awal proyek
