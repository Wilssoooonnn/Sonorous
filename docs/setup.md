# Setup Guide

Panduan ini menjelaskan langkah dari mesin kosong hingga halaman awal Sonorous dan endpoint `/api/health` berjalan lokal.

## 1. Pasang Prasyarat

1. Pasang **Git**.
2. Pasang **Node.js 24 LTS** (disarankan melalui `nvm`, `fnm`, atau installer resmi Node.js).
   Verifikasi versi runtime:
   ```bash
   node -v   # v24.x.x
   npm -v
   ```

## 2. Clone Repository dan Install Dependency

```bash
git clone <url-repository>
cd Sonorous
npm ci
```

Gunakan `npm ci` agar dependency terpasang persis sesuai `package-lock.json`. Jangan mencampur package manager lain (`yarn`, `pnpm`, atau `bun`).

## 3. Siapkan Environment Lokal

```bash
npm run setup:env
```

Langkah ini membuat `.env` dari `.env.example` dengan nilai aman untuk development lokal. File `.env` diabaikan oleh Git (`.gitignore`) sehingga secret tidak ter-commit.

Anda tidak perlu membuat akun Spotify atau API key YouTube untuk menjalankan aplikasi atau pengujian dasar.

## 4. Verifikasi Fondasi

Jalankan seluruh pemeriksaan kualitas sekaligus:

```bash
npm run verify
```

Perintah ini menjalankan secara berurutan:

1. `npm run check` (sinkronisasi SvelteKit + typecheck strict)
2. `npm run lint` (ESLint + aturan boundary modul)
3. `npm run format:check` (Prettier)
4. `npm run test:unit` (Vitest single-run)
5. `npm run build` (build produksi dengan adapter Node)

## 5. Jalankan Aplikasi

```bash
npm run dev
```

Buka di browser:

- `http://127.0.0.1:5173/` — Halaman awal Sonorous.
- `http://127.0.0.1:5173/api/health` — Response JSON status aplikasi.

## 6. (Opsional) Jalankan Smoke Test E2E

Pasang browser Chromium untuk Playwright sekali saja:

```bash
npx playwright install chromium
```

Di Linux tanpa dependensi sistem browser, gunakan:

```bash
npx playwright install --with-deps chromium
```

Lalu jalankan smoke test:

```bash
npm run test:e2e
```

## 7. Menjalankan Build Produksi Secara Lokal

```bash
npm run build
node --env-file=.env build
```

Server Node produksi secara default mendengarkan pada `PORT` (default `3000` jika tidak diatur) dan membaca `ORIGIN` dari environment runtime.
