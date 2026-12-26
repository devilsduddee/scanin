# Scanin — Panduan Logo & Ikon (Option B: Layered Sheet)

## Konsep
**Layered Sheet** — siluet lembar dokumen berlipat sudut di atas lapisan lembar kedua dengan satu celah pindai (*scan bar*) bersih menggunakan *negative space* (`fill-rule="evenodd"`). Melambangkan pemindaian dokumen bersih sekaligus pengelolaan/penggabungan banyak halaman tanpa klise ikon kamera.

## Master Files (`assets/logo-design/final/`)
- `scanin-symbol-color.svg` — master 2 warna (`#112D4E` + `#3F72AF`), *audit score* `100/100`, margin `L33 R33 T22 B22`.
- `scanin-symbol-small.svg` — versi ukuran kecil (`16–24 px`), celah lebih lebar & garis pindai lebih tebal.
- `variants/` — varian otomatis (`black`, `white`, `mono-112d4e`, `mono-3f72af`, `square`, `favicon`, `app-icon`) beserta PNG 512×512.
- `android-icon-*.svg` & `splash-icon.svg` — sumber vektor untuk aset Expo di `assets/images/`.

## Palet Warna Resmi
| Peran | HEX | Pemakaian |
|---|---|---|
| Primary (Deep Ink) | `#112D4E` | Lembar depan (latar terang), latar ubin *app icon* |
| Accent (Scan Blue) | `#3F72AF` | Lembar belakang (latar terang), lembar depan *splash icon* |
| Accent Light | `#5B8EC9` | Lembar belakang pada latar gelap / *app icon* |
| Paper Off-White | `#F9F7F7` | Lembar depan pada *app icon*, latar *splash* Light |
| Dark Ink Bg | `#0D1B2E` | Latar *splash* Dark |

## Aset Expo Terpasang (`assets/images/`)
- `icon.png` (1024×1024) — *full-bleed* `#112D4E`
- `android-icon-foreground.png` (512×512 transparan, di dalam *safe zone* 66%)
- `android-icon-background.png` (512×512 solid `#112D4E`)
- `android-icon-monochrome.png` (432×432 hitam murni untuk ikon bertema Android 13+)
- `splash-icon.png` (1024×1024 transparan `#3F72AF`/`#5B8EC9`, aman di `#F9F7F7` & `#0D1B2E`)
- `favicon.png` (48×48 dari `scanin-symbol-small.svg`)

## Aturan Pemakaian
- **Clear space minimal:** `1/4` lebar simbol di keempat sisi.
- **Ukuran minimal:** `16 px` (pakai `scanin-symbol-small.svg`), `24 px` ke atas pakai master.
- **Hindari:** menambahkan bayangan/gradien, mengubah sudut lipatan 45°, memutar/meregangkan simbol, atau menaruh versi `#112D4E` di atas latar gelap tanpa beralih ke versi *white* / *reversed*.
- **Catatan:** Belum dilakukan penelusuran merek dagang (*trademark search*) formal bila kelak aplikasi dirilis ke Play Store.
