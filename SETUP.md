# SETUP.md — Panduan Setup Awal Scanin (Tanpa Android Studio)

Panduan ini menyiapkan repositori **Scanin** dari nol menggunakan **Expo (SDK 54+) + NativeWind v4 + gluestack-ui + EAS Build** tanpa menginstal Android Studio di laptop lokal.

---

## Prasyarat Ringan
- **Node.js LTS** (v20+ direkomendasikan) & **Git**
- **VS Code** (atau editor ringan pilihan)
- Akun **Expo** gratis (untuk **EAS Build**, kuota 15 build Android/bulan)
- HP **Android 7.0+ (API 24+)** dengan **Google Play Services** aktif

---

## 1. Inisialisasi Proyek Expo + Salin File Handoff

```bash
# Buat proyek Expo TypeScript dengan expo-router
npx create-expo-app@latest scanin --template default
cd scanin
```

Salin file dari paket handoff ke repositori:
- `handoff/AGENTS.md` → `scanin/AGENTS.md`
- `handoff/tailwind.config.js` → `scanin/tailwind.config.js`
- `handoff/schema.sql` → `scanin/db/schema.sql`
- `04-prd.md`, `05-design.md`, `06-spec.md`, `07-vibe-rules.md` → `scanin/docs/`

---

## 2. Instal Library Inti Scanin

```bash
# NativeWind v4 (pin tailwindcss@3.4.17 agar stabil di Expo SDK 54)
npx expo install nativewind tailwindcss@3.4.17 react-native-reanimated react-native-safe-area-context

# Core Expo modules (dev client, file, picker, share, sqlite, font)
npx expo install expo-dev-client expo-file-system expo-document-picker expo-sharing expo-sqlite @expo-google-fonts/inter expo-font

# PDF engine & native scanner/thumbnail plugins
npx expo install react-native-document-scanner-plugin react-native-pdf-thumbnail pdf-lib
```

Inisialisasi **gluestack-ui** dan tarik komponen yang dibutuhkan saja:
```bash
npx gluestack-ui@latest init
```
*(Komponen target v1: `button`, `actionsheet`, `alert-dialog`, `form-control`, `input`, `badge`, `spinner`, `toast`.)*

---

## 3. Konfigurasi File Penting

### `global.css` (di root proyek)
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### `babel.config.js`
```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
      // Wajib di urutan terakhir; JANGAN tambahkan react-native-worklets/plugin
      "react-native-reanimated/plugin",
    ],
  };
};
```

### `metro.config.js`
```js
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: "./global.css" });
```

### `nativewind-env.d.ts` (di root proyek)
```ts
/// <reference types="nativewind/types" />
```

### `app.json` (tambahkan bagian `plugins` & `android.package`)
```json
{
  "expo": {
    "name": "Scanin",
    "slug": "scanin",
    "scheme": "scanin",
    "userInterfaceStyle": "automatic",
    "android": {
      "package": "com.personal.scanin"
    },
    "plugins": [
      "expo-router",
      "expo-sqlite",
      [
        "react-native-document-scanner-plugin",
        {
          "cameraPermission": "Izinkan Scanin mengakses kamera untuk memindai dokumen."
        }
      ]
    ]
  }
}
```

### Import di baris paling atas `app/_layout.tsx`
```tsx
import "../global.css";
```

---

## 4. Setup EAS Build (Cloud Build — Nol Android Studio)

```bash
npm install -g eas-cli
eas login
eas build:configure
```

Ubah isi `eas.json` menjadi:
```json
{
  "cli": {
    "version": ">= 12.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": {
        "gradleCommand": ":app:assembleDebug"
      }
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {}
  },
  "submit": {
    "production": {}
  }
}
```

---

## 5. Build Pertama & Workflow Harian (Hemat Kuota!)

1. **Build *Development Client* sekali di awal:**
   ```bash
   eas build --platform android --profile development
   ```
   Saat ditanya Android Keystore, pilih `Y` agar EAS mengelola otomatis. Setelah selesai, pindai QR code dari HP Android dan install APK *dev client*.

2. **Iterasi harian (0 kuota build, *hot-reload* instan lewat Wi-Fi):**
   ```bash
   npx expo start -c
   ```
   Buka aplikasi **Scanin (dev)** di HP Anda dan hubungkan ke server Metro di komputer (pastikan satu jaringan Wi-Fi, atau gunakan `npx expo start --tunnel` jika beda jaringan).

3. **Build APK final v1 (setelah semua fitur & QA `TS-01`–`TS-11` selesai):**
   ```bash
   eas build --platform android --profile preview
   ```
   Download dan install APK langsung ke HP Android pribadi Anda.

---

## 6. Cek Cepat Sebelum Mulai Fitur
- Jalankan `npx tsc --noEmit` untuk memastikan nol error TypeScript.
- Jangan menguji fitur kamera/`pdf-thumbnail` di **Expo Go** standar — wajib gunakan APK **dev client** dari langkah 5.1.
