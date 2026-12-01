# Arsitektur Sonorous

Dokumen ini mencatat struktur modul, arah dependency, kontrak fondasi player, batas integrasi, serta keputusan teknis pada tahap setup Sonorous.

## Catatan Inspeksi Awal

Saat inspeksi awal repository dilakukan, repository berada dalam kondisi kosong (belum ada commit, belum ada `package.json`, `AGENTS.md`, `planning.md`, maupun `docs/planning.md`). Fondasi project dibuat menggunakan CLI resmi Svelte (`sv create`) dengan template minimal TypeScript agar seluruh konfigurasi saling kompatibel sejak awal.

## Keputusan Teknis Utama

1. **Satu aplikasi SvelteKit + `@sveltejs/adapter-node`**
   - Menghindari overhead monorepo dan microservices sebelum dibutuhkan.
   - Menggunakan Node.js 24 LTS (`^24.0.0`) dan `npm` sebagai satu-satunya package manager.
2. **TypeScript Strict Mode & Zod pada Boundary**
   - `tsconfig.json` mengaktifkan `"strict": true`.
   - `zod` dipakai untuk validasi boundary (environment, input API, impor data) tanpa membocorkan nilai secret saat validasi gagal.
3. **CSS Sederhana & State Bawaan Svelte**
   - Menggunakan scoped CSS dan CSS custom properties di layout root, tanpa framework UI besar atau state manager tambahan.
4. **Dependency Minimal**
   - Wrapper IndexedDB (seperti `idb`) belum dipasang sampai implementasi `repositories/indexeddb/` dimulai pada fase berikutnya, untuk menghindari dependency yang belum terpakai.
   - Tidak ada ORM, database server aktif, SDK Spotify/YouTube global, library animasi, visualizer, analytics, atau AI.
5. **PWA / Service Worker Ditunda**
   - Service worker caching sengaja **tidak** diimplementasikan pada tahap fondasi. PWA akan ditambahkan setelah aturan cache, autentikasi, dan alur playback selesai dirancang agar tidak menyebabkan stale auth state atau konflik streaming audio.

## Struktur Modul

Folder dibuat sesuai kebutuhan aktual tanpa file kosong sekadar memenuhi struktur:

```text
src/
  lib/
    assets/             # Aset statis kecil yang dibundel (mis. favicon)
    config/             # Konfigurasi publik (aman untuk client & server)
    player/
      domain/           # Tipe murni, snapshot, generation ID, error terstruktur
      application/      # Kontrak koordinator player (PlayerController)
    repositories/
      contracts/        # Kontrak penyimpanan lokal (Track, Playlist, Settings)
    server/
      config/           # Konfigurasi privat server-only (tidak boleh ke client)
  routes/
    +layout.svelte      # Design tokens (CSS custom properties) & shell dasar
    +page.server.ts     # Memuat konfigurasi publik yang aman
    +page.svelte        # Halaman awal minimal Sonorous
    api/
      health/
        +server.ts      # GET /api/health (Cache-Control: no-store)
  app.html
tests/
  e2e/                  # Smoke test browser Playwright
scripts/
  setup-env.mjs         # Script inisialisasi .env lintas OS
docs/
  setup.md
  architecture.md
  environment.md
  development.md
```

Direktori berikut disiapkan dalam rancangan arsitektur dan akan dibuat saat fiturnya mulai dibangun:

- `src/lib/components/ui/` — Komponen presentasi murni.
- `src/lib/components/layout/` — Komponen tata letak aplikasi.
- `src/lib/features/{library,search,playlists,settings}/` — UI dan use case spesifik fitur.
- `src/lib/player/adapters/` — Implementasi detail browser/provider (`local`, `spotify`, `youtube`).
- `src/lib/repositories/indexeddb/` — Implementasi IndexedDB untuk kontrak di `repositories/contracts/`.
- `src/lib/stores/` — State reactive bawaan Svelte untuk UI.
- `src/lib/server/{auth,providers,security}/` — Kode autentikasi, integrasi provider, dan utilitas keamanan server.
- `tests/integration/` — Pengujian integrasi antar modul.

## Aturan Dependency Modul

Arah dependency mengalir dari lapisan luar (UI/routes/adapters) ke lapisan inti (`player/domain` dan `repositories/contracts`):

- `routes/` hanya melakukan komposisi halaman dan penanganan HTTP request.
- `components/ui/` berisi komponen presentasi yang tidak mengetahui provider, repository, atau server.
- `features/` berisi UI dan use case spesifik fitur.
- `player/domain/` berisi tipe dan fungsi murni tanpa import Svelte, DOM, SDK, atau database.
- `player/application/` mengatur koordinasi melalui interface (`PlayerAdapter`, kontrak domain), bukan implementasi adapter langsung.
- `player/adapters/` menangani detail browser API dan provider SDK.
- `repositories/contracts/` mendefinisikan kontrak penyimpanan.
- `repositories/indexeddb/` mengimplementasikan kontrak tersebut.
- `server/` hanya berisi kode server dan tidak boleh diimpor ke client.
- `config/` memisahkan konfigurasi publik (`src/lib/config/public.ts`) dari privat (`src/lib/server/config/env.ts`).
- Hindari circular dependency, barrel export besar, dan folder `utils/` sebagai tempat logika bisnis.
- **Jangan memakai singleton mutable di server untuk state pengguna** karena dapat bocor antar-request.
- **Browser API hanya boleh diakses dalam konteks browser** (mis. setelah cek `browser` dari `$app/environment` atau di dalam `$effect` / event handler), bukan saat SSR atau inisialisasi modul.

### Penegakan Otomatis vs Dokumentasi

`eslint.config.js` menegakkan boundary penting secara otomatis melalui aturan bawaan `no-restricted-imports` (tanpa plugin berat):

- `src/lib/player/domain/**` dilarang mengimpor `svelte`, `$app/*`, `$env/*`, `#lib/server/*`, adapters, application, repositories, components, features, stores, atau `idb`.
- `src/lib/player/application/**` dilarang mengimpor `svelte`, `#lib/server/*`, adapters konkret, atau IndexedDB.
- `src/lib/components/ui/**` dilarang mengimpor `#lib/server/*`, repositories, adapters, atau private env.
- Seluruh lapisan client-facing dilarang mengimpor `#lib/server/*` atau `$env/*/private`.

Boundary yang tidak cocok untuk aturan lint statis (seperti larangan singleton mutable per-request di server dan pencegahan akses Browser API saat SSR) ditegakkan melalui code review dan unit/E2E test.

## Lifecycle Player yang Direncanakan

Kontrak fondasi berada di `src/lib/player/domain/types.ts`, `src/lib/player/domain/errors.ts`, dan `src/lib/player/application/controller.ts`:

1. **Waktu dalam milidetik (`Milliseconds`)** untuk `durationMs`, `positionMs`, dan `addedAtMs`.
2. **Identitas terpisah:** `QueueEntry.entryId` terpisah dari `TrackRef.id` sehingga lagu yang sama dapat muncul beberapa kali dalam antrean.
3. **Capability eksplisit (`PlayerCapabilities`):** Setiap provider mendeklarasikan kemampuan aktualnya (`canSeek`, `canSetVolume`, `supportsBackgroundPlayback`, `requiresUserGesture`, dll.) tanpa asumsi seragam.
4. **Generation / Request ID (`PlaybackGeneration`):** Setiap permintaan `load` menaikkan nomor generasi. Event asinkron dari adapter membawa `generation`; event dengan generasi lama diabaikan melalui `isStaleGeneration()` agar tidak menimpa state lagu aktif.
5. **Satu sumber aktif & cleanup deterministik:**
   - Adapter memiliki lifecycle `initialize()`, `load()`, `play()`, `pause()`, dan `dispose()`.
   - `subscribe()` selalu mengembalikan fungsi `Unsubscribe`.
   - Saat berpindah provider, controller menjeda/membersihkan adapter lama sebelum mengaktifkan adapter baru.
6. **Status kontrak belum diimplementasikan:** Helper `createNotImplementedError()` memastikan fitur yang belum dibangun melaporkan `NOT_IMPLEMENTED` secara eksplisit, bukan berpura-pura berhasil.

## Batas Integrasi Provider

Sonorous mematuhi batas teknis dan kepatuhan berikut:

- Tidak memblokir iklan YouTube.
- Tidak mengekstrak atau mem-proxy stream audio provider.
- Tidak menjanjikan playback Spotify tanpa akun Spotify Premium.
- Tidak mengasumsikan tersedia SDK publik khusus YouTube Music.
- Tidak membuat background player YouTube tersembunyi.
- Tidak menyimpan token autentikasi di `localStorage`.
- Tidak menyatakan integrasi provider siap hanya karena environment variable tersedia.
