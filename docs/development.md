# Panduan Pengembangan

Panduan ini menjelaskan cara menambah fitur, provider, repository, dan pengujian pada Sonorous tanpa melanggar batas modul.

## 1. Menambah Fitur Baru

1. Buat folder fitur di bawah `src/lib/features/<nama-fitur>/`.
2. Pisahkan komponen presentasi yang bisa dipakai ulang ke `src/lib/components/ui/` (tanpa import provider, repository, atau kode server).
3. Letakkan komposisi halaman di `src/routes/`, bukan logika domain.
4. Gunakan state bawaan Svelte (runes `$state`, `$derived`, `$effect`) dan pastikan akses Browser API hanya dijalankan di konteks browser.

## 2. Menambah Provider / Adapter Player

1. Jangan mengubah kontrak `src/lib/player/domain/` dengan dependency Svelte, DOM, atau SDK.
2. Buat adapter konkret di `src/lib/player/adapters/<provider>/` yang mengimplementasikan `PlayerAdapter` dari `#lib/player/domain/types`.
3. Deklarasikan `PlayerCapabilities` secara jujur sesuai kemampuan provider tersebut.
4. Pastikan adapter:
   - Menerapkan lifecycle `initialize()`, `load()`, `play()`, `pause()`, dan `dispose()`.
   - Mengembalikan fungsi `Unsubscribe` dari `subscribe()`.
   - Meneruskan `generation` pada setiap event agar `player/application` dapat mengabaikan event lama.
   - Memuat SDK eksternal secara lazy (hanya ketika provider benar-benar digunakan), bukan global saat halaman dibuka.
5. Untuk kode server-side provider (OAuth, token exchange, proxy metadata non-audio):
   - Letakkan di `src/lib/server/providers/` dan `src/lib/server/auth/`.
   - Gunakan `requireSpotifyRuntimeConfig()` atau `requireYoutubeRuntimeConfig()` dari `#lib/server/config/env`.
   - Jangan pernah menyimpan state pengguna di singleton mutable pada proses server.
   - Patuhi batas integrasi yang tercatat di [docs/architecture.md](./architecture.md).

## 3. Menambah Repository Penyimpanan Lokal

1. Definisikan atau perluas kontrak interface di `src/lib/repositories/contracts/`.
2. Implementasikan penyimpanan IndexedDB di `src/lib/repositories/indexeddb/` (wrapper ringan seperti `idb` boleh ditambahkan saat implementasi dimulai).
3. Validasi data yang diimpor atau dibaca dari boundary eksternal menggunakan `zod`.
4. Pastikan komponen `src/lib/components/ui/` tidak pernah mengimpor repository secara langsung.

## 4. Menambah Pengujian

- **Unit test:** Letakkan `*.spec.ts` bersebelahan dengan modul terkait di `src/` (dijalankan oleh `npm run test:unit`).
- **Integration test:** Letakkan di `tests/integration/*.spec.ts` (juga dijalankan oleh `npm run test:unit`).
- **E2E smoke test:** Letakkan di `tests/e2e/*.e2e.ts` (dijalankan oleh `npm run test:e2e`).

Prinsip pengujian:

- Uji perilaku nyata, bukan sekadar detail internal implementasi.
- Gunakan fake/mock hanya pada boundary yang diperlukan.
- Pengujian dasar tidak boleh membutuhkan akun Spotify, API key YouTube, atau jaringan eksternal.
- Pastikan tidak ada secret yang bocor pada output test maupun artefak laporan kegagalan.

## 5. Checklist Sebelum Commit / PR

```bash
npm run verify
```

Jika mengubah perilaku browser atau route penting, jalankan juga:

```bash
npm run test:e2e
```
