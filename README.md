# flappy-horse-tools
A customizable 2D Flappy-style horse game built with Phaser, featuring an in-game CMS for assets and text styling management.

## Overview
Flappy Horse adalah game 2D bergaya Flappy Bird dengan karakter kuda.

Fitur utama:
- Gameplay endless runner (hindari rintangan dan kumpulkan skor)
- CMS in-game untuk ganti aset visual
- Pengaturan teks UI (font, ukuran, warna, stroke)
- Support run di web (desktop/mobile browser) dan Android (via Capacitor)

## Tech Stack
- TypeScript
- Phaser 3
- Vite
- Capacitor (Android)
- pnpm

## Prerequisites
Pastikan tools berikut sudah terpasang:
- Node.js 18+
- pnpm (`npm i -g pnpm`)
- Java JDK (untuk Android build)
- Android Studio + Android SDK (untuk run Android)

## Install
```bash
pnpm install
```

## Menjalankan di Web (Desktop/Browser)
### Development mode
```bash
pnpm dev
```
Lalu buka URL yang muncul di terminal (biasanya `http://localhost:5173`).

### Production preview
```bash
pnpm build
pnpm preview
```

## Menjalankan di Android Studio
Langkah pertama (atau setelah pull perubahan besar):

1. Build web assets:
```bash
pnpm build
```

2. Sync ke native Android project:
```bash
npx cap sync android
```

3. Buka project Android di Android Studio:
```bash
npx cap open android
```

4. Di Android Studio:
- Tunggu Gradle sync selesai
- Pilih device/emulator
- Klik **Run**

### Workflow saat ada perubahan kode web
Setiap selesai ubah kode TypeScript/Phaser, jalankan ulang:
```bash
pnpm build
npx cap sync android
```
Lalu run lagi dari Android Studio.

## Project Structure
```text
src/            # Game source code (scenes, objects, utils)
public/         # Static assets (audio, images)
android/        # Native Android project (Capacitor)
```
