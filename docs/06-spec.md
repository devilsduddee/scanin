# Technical Specification — Scanin

| Metadata | Keterangan |
|---|---|
| **Versi** | 1.1 |
| **Tanggal** | 2026-12-25 |
| **Status** | Approved |
| **Penulis** | Tim Produk & Rekayasa |
| **Referensi** | [project-context.md](./project-context.md), [03-scope.md](./03-scope.md), [04-prd.md](./04-prd.md), [05-design.md](./05-design.md) |

---

## TL;DR

Dokumen ini menerjemahkan kebutuhan [04-prd.md](./04-prd.md) dan desain [05-design.md](./05-design.md) menjadi spesifikasi teknis siap implementasi untuk aplikasi Android **Scanin v1**. Arsitektur bersifat **100% *offline-first* tanpa backend** menggunakan **Expo (React Native + TypeScript) + EAS Build** (tanpa Android Studio lokal), **NativeWind + gluestack-ui**, `react-native-document-scanner-plugin` (Google ML Kit), `pdf-lib`, `react-native-pdf-thumbnail`, `expo-file-system`, serta **`expo-sqlite`** lokal khusus untuk metadata tab **`Riwayat`** (bersama **`Beranda`** sebagai navigasi bawah 2 tab). Titik teknis paling kritis adalah pengelolaan memori saat memproses PDF hingga batas aman (**30 halaman / ±25 MB**), penanganan file riwayat yang dihapus di luar aplikasi, dan penggunaan *development build* (`expo-dev-client`). **Turso** tetap diparkir di luar MVP (`v2+`).

---

## 1. Ringkasan Arsitektur

- **Tujuan Produk:** Utilitas Android ringan, bebas iklan, dan bebas *watermark* untuk memindai dokumen fisik (*auto-crop* + filter format dokumen) serta merapikan PDF (*merge* dan hapus halaman) secara lokal dalam waktu < 60 detik.
- **Cakupan v1:** FR-01 s.d. FR-09 (Navigasi bawah 2 tab `Beranda`/`Riwayat`, Scan multi-halaman + rotasi + filter, Ringkasan Scan, Impor & validasi PDF, Merge PDF, Hapus Halaman PDF, Ekspor & Share lokal, Riwayat lokal `expo-sqlite`).
- **Tech Stack (Terkunci):**
  - **Runtime & Routing:** Expo (SDK 54+) + React Native + TypeScript + `expo-router` + `expo-dev-client` + **EAS Build** (kompilasi APK di *cloud*, tanpa Android Studio lokal).
  - **UI & Styling:** **NativeWind** (Tailwind CSS) + **gluestack-ui** (palet Utilitarian Minimalism: `#F9F7F7` / `#DBE2EF` / `#3F72AF` / `#112D4E`) + `@expo/vector-icons`.
  - **Pemindaian Dokumen:** `react-native-document-scanner-plugin` (membungkus Google ML Kit Document Scanner di Android).
  - **Pengolahan PDF:** `pdf-lib` (pure JS, lisensi MIT, *offline*) + `react-native-pdf-thumbnail` (memanfaatkan `PdfRenderer` native Android).
  - **Akses File & Berbagi:** `expo-file-system` *(API modern `File`/`Directory`/`Paths` SDK 54+)*, `expo-document-picker`, `expo-sharing`, `react-native-safe-area-context`.
  - **Database Lokal:** **`expo-sqlite`** (100% *offline*, 1 tabel `history_items` untuk tab `Riwayat`). *Turso diparkir di `v2+`.*

---

## 2. Aktor

| Aktor | Deskripsi | Hak Akses / Peran |
|---|---|---|
| **Pengguna Android** | Pemilik perangkat Android 7.0+ (API 24+) yang memindai dan merapikan dokumen pribadi. | Menjalankan seluruh fitur aplikasi secara lokal tanpa akun/login. |
| **Google ML Kit Scanner** *(Sistem Eksternal On-Device)* | Modul pemindai dokumen milik Google Play Services. | Menangani pratinjau kamera, deteksi tepi (*auto-crop*), rotasi, dan filter gambar dokumen. |
| **Android OS & File System** *(Sistem Eksternal On-Device)* | Penyedia izin kamera, *Storage Access Framework* (*document picker*), *Share Sheet*, dan penyimpanan lokal. | Memberi akses berkas PDF terpilih, menyimpan salinan output, dan membagikan ke aplikasi lain. |

---

## 3. Use Case Diagram

```mermaid
flowchart LR
    User(["Pengguna Android"])
    MLKit(["Google ML Kit Scanner"])
    OS(["Android OS / File System"])

    subgraph SYS["Scanin App (Android, Offline-First)"]
        UC1("Pindai Dokumen Multi-Halaman")
        UC2("Atur Filter & Rotasi Dokumen")
        UC3("Kelola Ringkasan Hasil Scan")
        UC4("Impor & Validasi PDF Lokal")
        UC5("Gabung PDF (Merge)")
        UC6("Hapus Halaman PDF")
        UC7("Simpan Lokal & Bagikan PDF")
    end

    User --- UC1
    User --- UC3
    User --- UC5
    User --- UC6
    User --- UC7

    UC1 -. "include" .-> UC2
    UC1 -. "include" .-> UC3
    UC1 --- MLKit
    UC2 --- MLKit

    UC5 -. "include" .-> UC4
    UC6 -. "include" .-> UC4
    UC3 -. "extend" .-> UC7
    UC5 -. "extend" .-> UC7
    UC6 -. "extend" .-> UC7

    UC4 --- OS
    UC7 --- OS
```

| ID | Use Case | Aktor | Prasyarat | Hasil | Prioritas |
|---|---|---|---|---|---|
| UC1 | Pindai Dokumen Multi-Halaman | Pengguna, ML Kit | Izin kamera aktif & Play Services tersedia | Daftar URI gambar hasil *crop* (1–30 hal) | Must |
| UC2 | Atur Filter & Rotasi Dokumen | Pengguna, ML Kit | Dalam sesi *scan* | Gambar ter-filter (*Original / Auto-Enhance / Grayscale / B&W*) | Must |
| UC3 | Kelola Ringkasan Hasil Scan | Pengguna | Minimal 1 gambar hasil *scan* | Sesi siap diekspor (bisa tambah/hapus halaman *scan*) | Must |
| UC4 | Impor & Validasi PDF Lokal | Pengguna, Android OS | Berkas dipilih dari *document picker* | Metadata valid (≤ 30 hal, ≤ 25 MB, tak terenkripsi) | Must |
| UC5 | Gabung PDF (*Merge*) | Pengguna, Android OS | Minimal 2 berkas PDF valid | 1 berkas PDF baru sesuai urutan antrean | Must |
| UC6 | Hapus Halaman PDF | Pengguna, Android OS | 1 berkas PDF valid terpilih | 1 berkas PDF baru (minimal 1 halaman tersisa) | Must |
| UC7 | Simpan Lokal & Bagikan PDF | Pengguna, Android OS | PDF output selesai dibuat | File tersimpan tanpa *watermark* & siap dibagikan | Must |

---

## 4. User Flow

### 4.1 Alur Scan & Ekspor Dokumen

```mermaid
flowchart TD
    A(["Buka Scanin"]) --> B["Layar Beranda"]
    B --> C["Tap Scan Dokumen"]
    C --> D{"Izin Kamera?"}
    D -- "Ditolak" --> E["Pesan Persisten + Opsi Pengaturan"]
    E --> B
    D -- "Diizinkan" --> F["UI ML Kit: Foto, Auto-Crop, Filter, Rotasi"]
    F --> G{"Aksi Pengguna?"}
    G -- "Batal" --> B
    G -- "Selesai" --> H["Layar Ringkasan Hasil Scan"]
    H --> I{"Perlu Scan Lagi?"}
    I -- "Ya" --> F
    I -- "Tidak" --> J{"Halaman > 0?"}
    J -- "Tidak (0 hal)" --> K["Tombol Simpan Nonaktif"]
    K --> H
    J -- "Ya" --> L["Tap Simpan & Bagikan PDF"]
    L --> M["Bangun PDF Lokal (Loading)"]
    M --> N["Layar Ekspor & Bagikan"]
    N --> O(["Simpan Lokal / Share Sheet"])
```

### 4.2 Alur Kelola PDF (*Merge* & *Hapus Halaman*)

```mermaid
flowchart TD
    A(["Beranda"]) --> B["Tap Kelola PDF"]
    B --> C["Actionsheet: Pilih Aksi"]
    C -- "Gabung PDF" --> D["Layar Gabung PDF"]
    C -- "Hapus Halaman" --> E["Layar Hapus Halaman PDF"]

    D --> F["Tap + Tambah PDF"]
    F --> G{"Validasi File"}
    G -- "Gagal (Rusak / Password / Limit)" --> H["Banner Error Persisten"]
    H --> D
    G -- "Valid" --> I["Masuk Antrean"]
    I --> J{"Antrean >= 2 File?"}
    J -- "Ya" --> K["Tap Gabungkan PDF"]

    E --> L["Pilih 1 PDF Lokal"]
    L --> M{"Validasi File"}
    M -- "Gagal" --> N["Banner Error Persisten"]
    N --> E
    M -- "Valid" --> O["Grid Thumbnail Halaman"]
    O --> P{"Tandai Hapus (Sisa >= 1?)"}
    P -- "Sisa 0" --> Q["Peringatan Inline, Simpan Nonaktif"]
    Q --> O
    P -- "Sisa >= 1" --> R["Tap Simpan PDF Baru"]

    K --> S["Layar Ekspor & Bagikan"]
    R --> S
```

---

## 5. Activity Diagram (Proses Validasi & Manipulasi PDF)

```mermaid
flowchart TD
    StartNode(["Mulai"]) --> U1

    subgraph User["Pengguna"]
        U1["Pilih PDF dari Perangkat"]
        U2["Atur Antrean / Tandai Halaman Hapus"]
        U3["Tekan Tombol Proses"]
        U4["Review / Ubah Nama / Bagikan"]
    end

    subgraph Validator["Modul Validasi"]
        V1{"Ekstensi & Ukuran <= 25 MB?"}
        V2{"Bisa Dimuat pdf-lib (Non-Password)?"}
        V3{"Total Halaman <= 30?"}
        VErr["Kembalikan Kode Error Ramah"]
    end

    subgraph PdfEngine["Engine PDF Lokal (pdf-lib)"]
        P1["Kunci UI (Loading Modal)"]
        P2["Salin Halaman Tersisa / Berurutan"]
        P3["Simpan Output ke Cache Lokal"]
        P4["Bersihkan Referensi Memori"]
    end

    U1 --> V1
    V1 -- "Tidak" --> VErr --> F1(["Selesai: Ditolak"])
    V1 -- "Ya" --> V2
    V2 -- "Tidak" --> VErr
    V2 -- "Ya" --> V3
    V3 -- "Tidak" --> VErr
    V3 -- "Ya" --> U2 --> U3 --> P1 --> P2 --> P3 --> P4 --> U4 --> F2(["Selesai: Sukses"])
```

### Aturan Bisnis Utama
1. Berkas PDF sumber asli **tidak pernah diubah atau dihapus** (*copy-on-write*).
2. Batas aman v1 per proses adalah **maksimal 30 halaman total** dan **≤ 25 MB** per berkas (atau total antrean *merge* `[ASUMSI]`).
3. Pada *Hapus Halaman PDF*, **minimal 1 halaman wajib tersisa**.
4. Pada *Gabung PDF*, **minimal 2 berkas PDF valid** wajib ada di antrean.
5. Nama berkas output wajib disanitasi dari karakter ilegal (`\ / : * ? " < > |`) dan selalu berakhiran `.pdf`.

---

## 6. Sequence Diagram (Scan → Bangun PDF → Bagikan)

```mermaid
sequenceDiagram
    actor U as Pengguna
    participant UI as Layar React Native
    participant SC as scannerService (ML Kit)
    participant PDF as pdfService (pdf-lib)
    participant FS as fileService (expo-file-system)
    participant OS as Android Share Sheet

    U->>UI: Tap "Scan Dokumen"
    UI->>SC: scanDocuments(maxPages: 30)
    alt Berhasil & Izin Aktif
        SC-->>UI: status="success", scannedImageUris[]
        UI->>UI: Tampilkan Ringkasan Hasil Scan
        U->>UI: Tap "Simpan & Bagikan PDF"
        UI->>UI: Tampilkan Modal Loading (non-dismissible)
        UI->>PDF: buildPdfFromImages(uris, outputName)
        PDF->>FS: Baca byte gambar lokal
        PDF->>PDF: Embed JPG/PNG ke halaman PDF
        PDF->>FS: Tulis output PDF ke cache directory
        FS-->>PDF: outputPdfUri, sizeBytes
        PDF-->>UI: Hasil PDF siap
        UI->>UI: Navigasi ke Layar Ekspor
        U->>UI: Tap "Bagikan PDF"
        UI->>FS: Sharing.shareAsync(outputPdfUri)
        FS->>OS: Buka Intent Share (application/pdf)
        OS-->>U: Pilihan WhatsApp / Email / Drive
    else Izin Ditolak / Gagal ML Kit
        SC-->>UI: Error (PERMISSION_DENIED / SCAN_FAILED)
        UI-->>U: Tampilkan AlertDialog Persisten + Opsi Pengaturan
    else Pengguna Membatalkan
        SC-->>UI: status="cancel"
        UI-->>U: Kembali ke Beranda tanpa error
    end
```

---

## 7. Model Data & Penyimpanan Lokal (`expo-sqlite` + `expo-file-system`)

Scanin v1 menyimpan berkas PDF hasil proses di direktori lokal aplikasi melalui `expo-file-system`, dan mencatat metadata daftar **`Riwayat`** ke satu tabel SQLite *offline* (**`expo-sqlite`**). Tidak ada data yang dikirim ke server atau *cloud* eksternal.

### 7.1 Struktur Direktori Lokal
```text
Paths.cache/scanin-temp/       # File gambar scan sementara & draft sebelum disimpan
Paths.document/scanin-out/     # File PDF final buatan Scanin yang dirujuk tab Riwayat
                               # (dikelola non-destruktif; file asli pengguna di luar folder ini tak tersentuh)
```

### 7.2 ER Diagram & Skema Tabel SQLite (`scanin.db`)

```mermaid
erDiagram
    HISTORY_ITEMS {
        text id PK
        text file_name
        text file_uri
        text source_type
        integer page_count
        integer size_bytes
        text created_at
    }
```

| Kolom | Tipe SQLite | Constraint | Keterangan |
|---|---|---|---|
| `id` | `TEXT` | `PRIMARY KEY` | Identifier unik (UUID / timestamp + suffix acak). |
| `file_name` | `TEXT` | `NOT NULL` | Nama berkas yang sudah disanitasi (akhiran `.pdf`). |
| `file_uri` | `TEXT` | `NOT NULL` | URI lokal di `Paths.document/scanin-out/`. |
| `source_type` | `TEXT` | `NOT NULL` `CHECK (source_type IN ('scan','merge','delete'))` | Asal fitur untuk *badge* (`Scan` / `Gabung` / `Hapus`). |
| `page_count` | `INTEGER` | `NOT NULL` | Jumlah halaman pada berkas PDF output. |
| `size_bytes` | `INTEGER` | `NOT NULL` | Ukuran berkas dalam byte. |
| `created_at` | `TEXT` | `NOT NULL` | Timestamp ISO-8601 (di-index menurun untuk urutan terbaru). |

### 7.3 Tipe Data Sesi (*TypeScript Interfaces*)

| Entitas (In-Memory) | Field Utama | Tipe | Keterangan |
|---|---|---|---|
| `ScannedPage` | `id`, `uri`, `pageNumber`, `width?`, `height?` | `string`, `string`, `number` | Item halaman pada *Ringkasan Hasil Scan*. |
| `PdfFileItem` | `id`, `uri`, `name`, `sizeBytes`, `pageCount` | `string`, `string`, `string`, `number`, `number` | Representasi 1 file PDF valid pada antrean *Merge* atau *Hapus Halaman*. |
| `PageThumbnail` | `pageIndex` (0-based), `pageNumber` (1-based), `thumbnailUri?`, `isMarkedForDelete`, `status` | `number`, `number`, `string`, `boolean`, `'idle' \| 'loading' \| 'ready' \| 'error'` | Model grid *thumbnail* pada layar *Hapus Halaman PDF*. |
| `ExportResult` | `uri`, `defaultName`, `sanitizedName`, `pageCount`, `sizeBytes`, `source` | `string`, `string`, `string`, `number`, `number`, `'scan' \| 'merge' \| 'delete'` | Data ringkasan pada layar *Ekspor & Bagikan*. |
| `AppError` | `code`, `title`, `message`, `recoverableAction?` | Enum kode error + string ramah | Dipakai agar UI selalu menampilkan pesan Bahasa Indonesia konsisten. |

> **Kode Error Terstandar:** `CAMERA_PERMISSION_DENIED`, `SCAN_FAILED`, `FILE_NOT_PDF`, `FILE_TOO_LARGE`, `PAGE_LIMIT_EXCEEDED`, `PDF_ENCRYPTED`, `PDF_CORRUPTED`, `STORAGE_FULL`, `EXPORT_FAILED`, `INSUFFICIENT_PAGES`.

---

## 8. State Diagram (Lifecycle Dokumen / Sesi)

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Capturing : "Tap Scan Dokumen"
    Idle --> SelectingPdf : "Tap Kelola PDF"

    Capturing --> Idle : "Batal / Izin Ditolak"
    Capturing --> EditingSession : "Scan Selesai (>=1 hal)"

    SelectingPdf --> Idle : "Batal"
    SelectingPdf --> ErrorState : "Validasi Gagal"
    ErrorState --> SelectingPdf : "Pilih Ulang / Tutup Error"
    SelectingPdf --> EditingSession : "PDF Valid"

    EditingSession --> Processing : "Tap Simpan / Gabungkan"
    Processing --> ErrorState : "Gagal Tulis / Memori Habis"
    Processing --> ReadyToExport : "PDF Output Berhasil"

    ReadyToExport --> ReadyToExport : "Ubah Nama / Share Ulang"
    ReadyToExport --> Idle : "Selesai → Beranda"
```

---

## 9. Kontrak Layanan Lokal (*Service Layer Contract*)

Seluruh logika bisnis dan akses *file system* dipisahkan dari komponen UI agar mudah diuji dan di-*debug*.

| Layanan | Fungsi | Input | Output | Error yang Dilempar | Use Case |
|---|---|---|---|---|---|
| `scannerService` | `scanDocuments(options?)` | `{ maxPages?: number; quality?: number }` | `{ status: 'success' \| 'cancel'; uris: string[] }` | `CAMERA_PERMISSION_DENIED`, `SCAN_FAILED` | UC1, UC2 |
| `pdfService` | `inspectPdf(uri, name, sizeBytes)` | `uri: string`, `name: string`, `sizeBytes: number` | `PdfFileItem` | `FILE_NOT_PDF`, `FILE_TOO_LARGE`, `PAGE_LIMIT_EXCEEDED`, `PDF_ENCRYPTED`, `PDF_CORRUPTED` | UC4 |
| `pdfService` | `buildPdfFromImages(imageUris, fileName)` | `string[]`, `string` | `ExportResult` | `INSUFFICIENT_PAGES`, `STORAGE_FULL`, `EXPORT_FAILED` | UC3, UC7 |
| `pdfService` | `mergePdfs(items, fileName)` | `PdfFileItem[]`, `string` | `ExportResult` | `INSUFFICIENT_PAGES`, `PAGE_LIMIT_EXCEEDED`, `PDF_ENCRYPTED`, `EXPORT_FAILED` | UC5, UC7 |
| `pdfService` | `deletePdfPages(item, removedIndices, fileName)` | `PdfFileItem`, `number[]`, `string` | `ExportResult` | `INSUFFICIENT_PAGES`, `EXPORT_FAILED` | UC6, UC7 |
| `pdfService` | `generatePageThumbnail(pdfUri, pageIndex)` | `string`, `number` | `{ uri: string }` | `PDF_CORRUPTED` | UC6 |
| `fileService` | `pickPdfFiles(multiple)` | `boolean` | `{ uri, name, sizeBytes }[]` | - *(array kosong jika batal)* | UC4 |
| `fileService` | `sanitizeFileName(rawName)` | `string` | `string` *(akhiran `.pdf`)* | - | UC7 |
| `fileService` | `saveToDevice(tempUri, fileName)` | `string`, `string` | `{ savedUri: string }` | `STORAGE_FULL`, `EXPORT_FAILED` | UC7 |
| `fileService` | `sharePdf(uri)` | `string` | `void` | `EXPORT_FAILED` | UC7 |
| `fileService` | `cleanupTempFiles()` | - | `void` | *(silent log)* | UC3, UC7 |
| `historyService` | `initHistoryDb()` | - | `Promise<void>` | *(log error lokal)* | UC7 |
| `historyService` | `addHistoryItem(result)` | `ExportResult` | `Promise<HistoryItem>` | `EXPORT_FAILED` | UC7 |
| `historyService` | `listHistoryItems()` | - | `Promise<HistoryItemWithStatus[]>` | *(set `fileExists: false` bila hilang)* | FR-09 |
| `historyService` | `deleteHistoryItem(id, deleteFile)` | `string`, `boolean` | `Promise<void>` | *(toleran jika file sudah hilang)* | FR-09 |

---

## 10. Struktur Komponen & Folder

### 10.1 Pemetaan Kebutuhan ke Library Siap Pakai

| Kebutuhan | Library / Komponen Siap Pakai | Catatan |
|---|---|---|
| Navigasi antar layar | `expo-router` | Standar *file-based routing* Expo. |
| Styling & *Design Tokens* | `nativewind` + `tailwind.config.js` | Menerapkan palet `#F9F7F7`, `#DBE2EF`, `#3F72AF`, `#112D4E`. |
| Komponen UI dasar | `gluestack-ui` (`Button`, `Actionsheet`, `AlertDialog`, `FormControl`, `Input`, `Badge`, `Spinner`, `Toast`) | Diinstal selektif via CLI; tidak membuat tombol/modal dari nol. |
| Ikon vektor | `@expo/vector-icons` (`Ionicons` / `Feather`) | Satu keluarga konsisten; nol emoji. |
| Kamera, *auto-crop*, filter | `react-native-document-scanner-plugin` | Menggunakan `responseType: 'imageFilePath'` & `maxNumDocuments: 30` (wajib *dev build*). |
| Baca/Tulis/Merge/Hapus PDF | `pdf-lib` | Pure JS *offline*, lisensi MIT. |
| Render *thumbnail* halaman PDF | `react-native-pdf-thumbnail` | Native Android `PdfRenderer` (wajib *dev build*). |
| *File picker* & *Share* | `expo-document-picker`, `expo-sharing` | Memakai dialog sistem Android standar. |
| Penyimpanan lokal | `expo-file-system` | **Gunakan API modern `File`/`Directory`/`Paths` SDK 54+** (hindari fungsi *legacy* yang usang kecuali diperlukan sementara untuk *base64*). |
| Database lokal (`Riwayat`) | `expo-sqlite` | 1 tabel `history_items`, 100% *offline*, resmi bawaan Expo. |
| Daftar panjang / grid | `FlatList` (`react-native`) | Wajib virtualisasi agar lancar hingga 30 halaman. |
| *Safe area* | `react-native-safe-area-context` | Menghindari tumpang tindih *notch* & *gesture bar*. |

### 10.2 Struktur Folder (`expo-router` Konvensional)

```text
scanin/
├── app/                         # Layar & navigasi (expo-router)
│   ├── _layout.tsx              # Root layout: GluestackUIProvider + SafeAreaProvider + Font + init DB
│   ├── (tabs)/                  # Navigasi bawah 2 tab
│   │   ├── _layout.tsx          # Bottom Tab Bar: Beranda & Riwayat
│   │   ├── index.tsx            # Tab 1: Beranda (Scan Dokumen / Kelola PDF)
│   │   └── history.tsx          # Tab 2: Riwayat (semua file hasil proses)
│   ├── scan-summary.tsx         # Layar 2: Ringkasan Hasil Scan
│   ├── merge-pdf.tsx            # Layar 3: Gabung PDF
│   ├── delete-pages.tsx         # Layar 4: Hapus Halaman PDF
│   └── export.tsx               # Layar 5: Ubah Nama, Simpan & Bagikan
├── components/
│   ├── ui/                      # Komponen gluestack-ui (ditarik via CLI)
│   ├── ErrorBanner.tsx          # Kotak error persisten lintas layar (memakai Box/Alert token)
│   ├── LoadingOverlay.tsx       # Modal loading non-dismissible untuk proses >300ms
│   └── PageThumbnailCard.tsx    # Item grid halaman (indikator hapus non-warna)
├── services/                    # Logika bisnis & integrasi native/file/DB (terpisah dari UI)
│   ├── scannerService.ts
│   ├── pdfService.ts
│   ├── fileService.ts
│   └── historyService.ts
├── lib/
│   ├── constants.ts             # Batas aman (MAX_PAGES = 30, MAX_BYTES = 25MB)
│   ├── errors.ts                # Pemetaan kode AppError → pesan Bahasa Indonesia
│   └── filename.ts              # Helper timestamp & sanitasi nama file
├── types/
│   └── document.ts              # Interface TypeScript sesi, hasil ekspor & riwayat
├── app.json                     # Konfigurasi Expo + plugin scanner & izin kamera
├── eas.json                     # Profil EAS Build (development APK & preview APK)
└── tailwind.config.js           # Design tokens warna & tipografi Scanin
```

---

## 11. Aturan Bisnis, Edge Case & Error State

| Skenario | Perilaku Sistem yang Diharapkan | Pesan / Tampilan UI |
|---|---|---|
| Izin kamera ditolak | Tidak *crash*; kembali aman ke Beranda dengan jalur ke Pengaturan HP. | `AlertDialog`: `"Izin kamera diperlukan untuk memindai dokumen. Aktifkan di Pengaturan HP."` |
| Batal di tengah *scan* / *file picker* | Tidak menampilkan error; tidak meninggalkan file sampah. | Kembali diam ke layar sebelumnya. |
| File PDF ber-password | Ditolak saat `inspectPdf` (`PDF_ENCRYPTED`); antrean tidak berubah. | `ErrorBanner` persisten: `"File ini terkunci password. Scanin v1 belum mendukung PDF terenkripsi."` |
| File rusak / bukan PDF | Ditolak saat `inspectPdf` (`PDF_CORRUPTED` / `FILE_NOT_PDF`). | `ErrorBanner` persisten: `"File tidak dapat dibaca atau bukan PDF yang valid."` |
| Total > 30 hal atau > 25 MB | Blokir penambahan/pemrosesan untuk mencegah OOM. | `ErrorBanner` persisten: `"Batas aman v1 maksimal 30 halaman atau 25 MB per proses agar aplikasi tetap ringan."` |
| Menandai semua halaman untuk dihapus | Dicegah / tombol simpan nonaktif bila sisa = 0. | Peringatan *inline*: `"Minimal 1 halaman harus tersisa untuk menyimpan PDF."` |
| Menekan tombol proses dua kali (*double tap*) | Tombol langsung terkunci + `LoadingOverlay` muncul hingga selesai. | `"Menggabungkan dokumen… Mohon tunggu sebentar."` |
| Nama file dikosongkan / karakter ilegal | Karakter ilegal dihapus otomatis; jika kosong kembali ke nama default bertanggal. | Error *inline* di bawah `Input` bila nama tidak valid. |
| Ruang penyimpanan penuh | Proses dibatalkan aman, file *temp* dibersihkan, file asli tidak tersentuh. | `AlertDialog`: `"Penyimpanan perangkat tidak cukup untuk menyimpan PDF."` |
| Gagal merender 1 *thumbnail* halaman | Tampilkan *placeholder* bertuliskan `"Hal N"` dengan ikon dokumen (proses hapus tetap berjalan). | Tidak memblokir seluruh grid. |
| Menekan tombol *Back* saat sesi *scan* belum disimpan | Muncul konfirmasi sebelum membuang hasil sementara. | `AlertDialog`: `"Buang hasil scan ini?"` (*Lanjutkan* / *Buang*). |

---

## 12. Skenario Uji QA (*Test Scenarios*)

### TS-01 — Beranda Minimalis & Offline (Ref: FR-01, NFR-05)
- **Tipe:** Happy Path
- **Aktor & Prasyarat:** Perangkat dalam mode pesawat (*offline*), aplikasi baru dipasang.
- **Langkah Uji:**
  1. Buka aplikasi **Scanin** → langsung tampil layar Beranda.
- **Hasil Akhir yang Diharapkan:** Dua aksi utama (*Scan Dokumen*, *Kelola PDF*) tampil jelas tanpa *login*, tanpa iklan, dan tanpa error jaringan.

### TS-02 — Scan Multi-Halaman & Filter Dokumen (Ref: FR-02, FR-03, FR-04)
- **Tipe:** Happy Path
- **Aktor & Prasyarat:** Izin kamera diberikan; 3 lembar dokumen fisik siap dipindai.
- **Langkah Uji:**
  1. Tap *Scan Dokumen* → pindai 3 halaman menggunakan mode *Auto-Enhance* / *B&W*.
  2. Konfirmasi selesai → layar *Ringkasan Hasil Scan* menampilkan 3 halaman.
  3. Hapus 1 halaman yang keliru → tersisa 2 halaman → tap *Simpan & Bagikan PDF*.
- **Hasil Akhir yang Diharapkan:** Layar *Ekspor* menampilkan PDF 2 halaman tanpa *watermark*, teks terbaca jelas.

### TS-03 — Izin Kamera Ditolak (Ref: FR-02, NFR-03)
- **Tipe:** Error Handling
- **Aktor & Prasyarat:** Izin kamera Android disetel ke *Tolak*.
- **Langkah Uji:**
  1. Dari Beranda, tap *Scan Dokumen* → tolak dialog izin kamera.
- **Hasil Akhir yang Diharapkan:** Aplikasi tidak *crash* dan menampilkan dialog persisten berisi penjelasan + tombol membuka Pengaturan HP / Batal.

### TS-04 — Batal Sesi Scan di Tengah Jalan (Ref: FR-02)
- **Tipe:** Edge Case
- **Aktor & Prasyarat:** Pengguna membuka kamera pemindai.
- **Langkah Uji:**
  1. Tekan tombol *Back*/Batal pada antarmuka pemindai sebelum menyelesaikan sesi.
- **Hasil Akhir yang Diharapkan:** Kembali ke Beranda tanpa pesan error dan tanpa file sementara tersisa di penyimpanan.

### TS-05 — Gabung 2 PDF Valid (Ref: FR-05, FR-06, FR-08)
- **Tipe:** Happy Path
- **Aktor & Prasyarat:** Terdapat `A.pdf` (2 hal) dan `B.pdf` (3 hal) di penyimpanan HP.
- **Langkah Uji:**
  1. Beranda → *Kelola PDF* → *Gabung PDF* → tombol *Gabungkan PDF* awalnya nonaktif.
  2. Pilih `A.pdf` (tombol masih nonaktif) lalu pilih `B.pdf` (tombol aktif).
  3. Tap *Gabungkan PDF* → indikator *loading* muncul → layar *Ekspor* terbuka.
  4. Buka PDF hasil & periksa file asli `A.pdf` dan `B.pdf`.
- **Hasil Akhir yang Diharapkan:** PDF hasil berisi 5 halaman berurutan (`A` lalu `B`), tanpa *watermark*; file asli tidak berubah.

### TS-06 — Impor PDF Ber-Password / Rusak (Ref: FR-05, NFR-03)
- **Tipe:** Error Handling
- **Aktor & Prasyarat:** Tersedia 1 PDF terkunci *password* dan 1 file `.pdf` rusak/palsu.
- **Langkah Uji:**
  1. Coba impor masing-masing file di layar *Gabung PDF* maupun *Hapus Halaman PDF*.
- **Hasil Akhir yang Diharapkan:** File ditolak tanpa *crash*, muncul `ErrorBanner` persisten berbahasa Indonesia yang mudah dipahami.

### TS-07 — Batas Aman 30 Halaman / 25 MB (Ref: FR-05, NFR-01)
- **Tipe:** Edge Case / Boundary
- **Aktor & Prasyarat:** Tersedia 2 PDF dengan total 32 halaman atau 1 PDF berukuran 28 MB.
- **Langkah Uji:**
  1. Coba impor PDF tersebut ke layar *Gabung PDF* atau *Hapus Halaman PDF*.
- **Hasil Akhir yang Diharapkan:** Pemrosesan dicegah dan `ErrorBanner` peringatan batas **30 halaman / 25 MB** tampil persisten.

### TS-08 — Hapus Halaman PDF & Indikator Non-Warna (Ref: FR-07, NFR-06)
- **Tipe:** Happy Path & Accessibility
- **Aktor & Prasyarat:** Tersedia `dokumen.pdf` (4 halaman).
- **Langkah Uji:**
  1. Buka *Hapus Halaman PDF* → pilih `dokumen.pdf` → grid menampilkan 4 *thumbnail*.
  2. Tandai halaman 2 dan 4 → periksa indikator visual (overlay gelap + ikon hapus + teks `"Hapus"` + border merah).
  3. Tap *Simpan PDF Baru (2 hal)*.
- **Hasil Akhir yang Diharapkan:** Terbentuk PDF baru berisi halaman 1 dan 3 asli; `dokumen.pdf` sumber tetap 4 halaman.

### TS-09 — Cegah Hapus Semua Halaman (Ref: FR-07)
- **Tipe:** Edge Case
- **Aktor & Prasyarat:** `dokumen.pdf` (2 halaman) terbuka di layar *Hapus Halaman PDF*.
- **Langkah Uji:**
  1. Tandai halaman 1 dan halaman 2 sekaligus untuk dihapus.
- **Hasil Akhir yang Diharapkan:** Peringatan *inline* `"Minimal 1 halaman harus tersisa"` tampil dan tombol simpan dinonaktifkan.

### TS-10 — Ubah Nama, Sanitasi & Share Sheet (Ref: FR-08)
- **Tipe:** Happy Path & Edge Case
- **Aktor & Prasyarat:** Layar *Ekspor* terbuka dari hasil *Scan* / *Merge* / *Delete*.
- **Langkah Uji:**
  1. Masukkan nama `Laporan/2026:Final` → simpan/bagikan.
  2. Tap *Bagikan PDF* → dialog berbagi sistem Android terbuka.
- **Hasil Akhir yang Diharapkan:** Nama file disanitasi aman (tanpa `/` atau `:`), berakhiran `.pdf`, dan dapat langsung dikirim ke WhatsApp/email.

### TS-11 — Tab Riwayat & Penanganan File Hilang (Ref: FR-09, NFR-04)
- **Tipe:** Happy Path & Edge Case
- **Aktor & Prasyarat:** Pengguna telah menghasilkan 1 PDF dari *Scan* dan 1 PDF dari *Gabung PDF*.
- **Langkah Uji:**
  1. Buka tab **`Riwayat`** → verifikasi kedua file muncul berurutan terbaru di atas lengkap dengan *badge* (`Scan`, `Gabung`), halaman, MB, dan tanggal.
  2. Tap ikon **Bagikan** pada salah satu item → Android *Share Sheet* terbuka.
  3. Hapus salah satu file PDF secara eksternal (atau simulasi `fileExists = false`) lalu buka ulang tab **`Riwayat`**.
  4. Hapus entri tersebut dari **`Riwayat`** melalui dialog konfirmasi.
- **Hasil Akhir yang Diharapkan:** Saat file hilang secara eksternal, aplikasi tidak *crash*, tombol **Bagikan** nonaktif, muncul label `"File tidak ditemukan"`, dan entri dapat dibersihkan dengan aman tanpa menyentuh file sumber lain.

---

## 13. Pre-Mortem: Simulasi Risiko Rilis v1

Simulasi: *14 hari setelah v1 selesai dibangun, aplikasi gagal dipakai atau ditinggalkan di perangkat pribadi.*

### Tigers (Ancaman Nyata yang Perlu Dimitigasi)

| Risiko `[RISIKO]` | Kategori | Dampak | Mitigasi Konkret | Tahap / Pemilik | Target |
|---|---|---|---|---|---|
| **R1:** *Development build* EAS gagal *compile* akibat konflik versi SDK/plugin (`document-scanner-plugin` / `pdf-thumbnail`). | *Launch-Blocking* | Proyek terhenti sejak awal tanpa Android Studio lokal. | Kunci versi paket yang kompatibel dengan SDK Expo yang sama, uji build *dev client* **di Hari ke-1/2** sebelum menulis seluruh layar. | Pengembang solo (Irisan 1) | Akhir Minggu 1 |
| **R2:** Kuota gratis EAS Build (15 *build* Android/bulan) habis karena *rebuild* berulang. | *Launch-Blocking* | Tidak bisa menghasilkan APK rilis v1 di bulan berjalan. | Build *dev client* sekali saja di awal; iterasi UI/JS via *hot-reload*; simpan minimal 3 kuota *build* untuk APK *preview/release* akhir. | Pengembang solo | Sepanjang v1 |
| **R3:** `pdf-lib` + `Base64` memicu *Out-Of-Memory* (OOM) pada HP Android menengah saat *merge* PDF bergambar. | *Launch-Blocking* | Aplikasi *crash* tepat saat merapikan berkas penting. | Tegakkan batas 30 hal / 25 MB, gunakan API modern `expo-file-system`, hindari duplikasi array buffer di memori, dan uji beban 2×15 hal. | Pengembang solo (Irisan 2) | Akhir Minggu 2 |
| **R4:** Hasil filter *Auto-Enhance* ML Kit dirasa tetap kalah tajam dibanding *Magic Color* CamScanner. | *Fast-Follow* | Pengguna kembali membuka CamScanner untuk dokumen penting. | Uji 5 dokumen nyata di akhir *Irisan 1*; jika kurang tajam, jadwalkan preset filter kontras tambahan di v1.1. | Pengembang solo / Pengguna | Akhir Minggu 1 |
| **R5:** Penurunan dukungan/pembaruan `react-native-pdf-thumbnail` pada pembaruan Expo SDK mendatang. | *Track* | Gagal *build* saat *upgrade* versi Expo di masa depan. | Isolasi pemanggilannya di `pdfService.ts` agar mudah diganti pustaka lain tanpa mengubah UI. | Pengembang solo | Pasca-v1 |

### Paper Tigers (Kekhawatiran Berlebihan)
- *"Tidak adanya database (SQLite/Turso) akan membuat aplikasi terasa kurang lengkap."* → Tidak relevan di v1 karena file dikelola langsung oleh File Manager HP dan dibagikan lewat *Share Sheet*.
- *"Tidak adanya halaman Settings / dark-mode toggle manual akan mengganggu."* → Aplikasi otomatis mengikuti tema sistem Android dan seluruh *default* sudah sehat.

### Elephants (Hal yang Perlu Disadari Jujur)
- **Waktu antrean EAS Build *free tier*** bisa tidak terprediksi saat jam sibuk (bisa belasan menit hingga lebih lama), sehingga perlu direncanakan saat belajar.
- **Disiplin berhenti di v1:** Godaan menambah fitur *TTD Foto Kertas Putih* atau *konversi file* sebelum Irisan 1–2 terpasang di HP sangat tinggi — patuhi *circuit breaker* 2 minggu.

---

## 14. Traceability Matrix

| Requirement PRD | Use Case | Flow / Activity | Layanan (`services/`) | Skenario Uji |
|---|---|---|---|---|
| FR-01 (Beranda Minimalis) | - | User Flow 4.1 & 4.2 | - | TS-01 |
| FR-02 (Scan & Auto-Crop) | UC1 | User Flow 4.1, Sequence 6 | `scannerService.scanDocuments` | TS-02, TS-03, TS-04 |
| FR-03 (Filter Format Dokumen) | UC2 | User Flow 4.1 | `scannerService.scanDocuments` (ML Kit) | TS-02 |
| FR-04 (Ringkasan Hasil Scan) | UC3 | User Flow 4.1, Sequence 6 | `pdfService.buildPdfFromImages` | TS-02 |
| FR-05 (Impor & Validasi PDF) | UC4 | User Flow 4.2, Activity 5 | `fileService.pickPdfFiles`, `pdfService.inspectPdf` | TS-05, TS-06, TS-07 |
| FR-06 (Gabung PDF) | UC5 | User Flow 4.2, Activity 5 | `pdfService.mergePdfs` | TS-05, TS-07 |
| FR-07 (Hapus Halaman PDF) | UC6 | User Flow 4.2, Activity 5 | `pdfService.generatePageThumbnail`, `pdfService.deletePdfPages` | TS-08, TS-09 |
| FR-08 (Ekspor & Share Instan) | UC7 | User Flow 4.1/4.2, Sequence 6 | `fileService.sanitizeFileName`, `saveToDevice`, `sharePdf` | TS-02, TS-05, TS-10 |
| FR-09 (Tab Riwayat `expo-sqlite`) | UC7 | User Flow 4.1/4.2 | `historyService.*` | TS-11 |

---

## 15. Open Questions & Assumptions

- `[ASUMSI]` Batas aman total 30 halaman / ±25 MB per proses cukup untuk kebutuhan administratif pribadi tanpa memicu OOM di Android menengah.
- `[ASUMSI]` Versi Expo SDK terbaru (SDK 54+) kompatibel dengan `react-native-document-scanner-plugin` dan `react-native-pdf-thumbnail` saat *dev build* perdana dijalankan.
- `[ASUMSI]` Google Play Services aktif di perangkat Android pribadi pengguna (syarat *engine* ML Kit Document Scanner).
- `[PERTANYAAN]` Apakah saat *build* perdana ingin sekaligus menguji *preview APK* di perangkat fisik sebelum mengerjakan *Irisan 2* (*merge/delete*)?
- `[PERTANYAAN]` Untuk fitur **v1.1 (TTD Visual Foto Kertas Putih)** nanti, apakah penghapusan latar putih lebih disukai berjalan otomatis (*default threshold*) atau dilengkapi *slider* pengatur kepekaan tinta?

---

## 16. Out of Scope (Later)

- **v1.1 (*Irisan 3*):** **Tanda Tangan Visual dari Foto Kertas Putih** (*crop* → hapus latar putih → PNG transparan → tempel/*resize* → *flatten* PDF), *drag-and-drop reorder* halaman, *Share-to-App* (*Android Intent*), serta preset filter kontras tambahan.
- **v2+ / Di Luar MVP:** Sinkronisasi database metadata *cloud* dengan **Turso**, konversi multi-format file (Word/Excel/PPT ↔ PDF), dan kompresi ukuran PDF.
- **Tidak Direncanakan:** Tanda tangan digital kriptografis/sertifikat, OCR, *cloud storage* file dokumen, iklan, akun/login, *analytics*, dukungan iOS.

---

## 17. Changelog

| Versi | Tanggal | Perubahan | Alasan |
|---|---|---|---|
| 1.0 | 2026-12-25 | Draf awal spesifikasi teknis lengkap (diagram alur/use case/activity/sequence/state, kontrak layanan, struktur folder Expo Router, 10 skenario QA, dan *pre-mortem* risiko). | Persiapan transisi dari PRD & desain menuju implementasi. |
| 1.1 | 2026-12-25 | Menambahkan dukungan **navigasi bawah 2 tab (`Beranda` & `Riwayat`)** dengan skema SQLite lokal **`expo-sqlite`** (`history_items`), `historyService.ts`, rute `app/(tabs)/`, skenario uji `TS-11`, dan menaikkan status menjadi `Approved`. | Memenuhi kebutuhan melihat dan membagikan ulang berkas hasil proses tanpa menambah *cloud sync* (**Turso** tetap di `v2+`). |
