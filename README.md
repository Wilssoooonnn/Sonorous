# Sonorous

Sonorous adalah aplikasi pemutar musik berbasis web dengan antarmuka bersih, performa tinggi, dan penggunaan resource rendah.

> **Status saat ini:** Fondasi project dan development environment. Aplikasi pemutar musik lengkap (audio lokal, antrean, playlist, Spotify, dan YouTube) belum diimplementasikan pada tahap ini.

## Prasyarat

- **Node.js 24 LTS** (tercatat di `.nvmrc`)
- **npm** (satu-satunya package manager yang digunakan)
- **Git**

## Instalasi dari Clone

```bash
git clone <url-repository>
cd Sonorous
npm ci
```

## Setup Environment

Buat file `.env` lokal dari `.env.example` menggunakan script lintas OS bawaan:

```bash
npm run setup:env
```

Script ini:

- Hanya membuat `.env` jika belum ada (aman dijalankan ulang tanpa menimpa konfigurasi Anda).
- Menghasilkan `SESSION_SECRET` dan `TOKEN_ENCRYPTION_KEY` acak dengan modul `node:crypto` tanpa mencetaknya ke terminal.
- Tidak memerlukan kredensial Spotify atau YouTube agar aplikasi dapat berjalan.

## Menjalankan Development Server

```bash
npm run dev
```

Secara default aplikasi berjalan di `http://127.0.0.1:5173` (atau `http://localhost:5173`).

- Halaman awal: `/`
- Health check: `/api/health`

## Pemeriksaan Kualitas

```bash
npm run check         # SvelteKit sync + TypeScript strict typecheck
npm run lint          # ESLint + aturan boundary modul
npm run format        # Format kode dengan Prettier
npm run format:check  # Periksa konsistensi format tanpa mengubah file
npm run test:unit     # Jalankan unit test Vitest sekali (non-watch)
npm run verify        # Jalankan check, lint, format:check, test:unit, dan build
```

Untuk smoke test browser (Playwright):

```bash
npx playwright install chromium
npm run test:e2e
```

## Build dan Start Produksi

Sonorous menggunakan `@sveltejs/adapter-node`.

```bash
npm run build
```

> **Penting:** Server produksi (`node build`) **tidak** otomatis membaca file `.env`. Anda harus menyediakan variabel environment dari process manager, platform hosting, atau flag `--env-file` bawaan Node.js 24.

Contoh menjalankan hasil build secara lokal dengan file `.env`:

```bash
node --env-file=.env build
```

Atau dengan environment yang sudah diekspor di shell/container:

```bash
ORIGIN=http://127.0.0.1:3000 PORT=3000 npm run start
```

Untuk pratinjau hasil build Vite lokal:

```bash
npm run preview
```

## Troubleshooting Umum

- **Versi Node.js tidak sesuai:** Pastikan menggunakan Node.js 24 LTS (`nvm use` akan membaca `.nvmrc`).
- **`npm run test:e2e` gagal karena browser belum terpasang:** Jalankan `npx playwright install chromium` (atau `npx playwright install --with-deps chromium` di Linux).
- **Error validasi environment saat mengaktifkan Spotify/YouTube:** Ketika `SPOTIFY_ENABLED=true` atau `YOUTUBE_ENABLED=true`, kredensial provider yang sesuai wajib diisi. Lihat [docs/environment.md](./docs/environment.md).
- **`npm run start` tidak membaca `.env`:** Gunakan `node --env-file=.env build` atau injeksikan variabel melalui environment OS/service manager.

## Dokumentasi Lain

- [docs/setup.md](./docs/setup.md) — Panduan setup dari mesin kosong sampai aplikasi berjalan.
- [docs/architecture.md](./docs/architecture.md) — Struktur modul, aturan dependency, lifecycle player, dan keputusan arsitektur.
- [docs/environment.md](./docs/environment.md) — Daftar variabel environment, validasi, dan pengelolaan secret.
- [docs/development.md](./docs/development.md) — Panduan menambah fitur, provider, repository, dan pengujian.
