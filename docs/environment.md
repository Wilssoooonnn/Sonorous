# Konfigurasi Environment

Sonorous memisahkan konfigurasi publik dan server-only secara ketat:

- **Publik:** `src/lib/config/public.ts` (parser murni yang hanya membaca variabel berawalan `PUBLIC_`, diteruskan ke UI melalui server load).
- **Privat (server-only):** `src/lib/server/config/env.ts` (hanya berjalan di server melalui `process.env` saat runtime, dilarang diimpor ke client oleh SvelteKit dan ESLint).

## Daftar Variabel Environment

| Variabel                | Scope           | Wajib Sekarang?                   | Default                   | Keterangan                                                                        |
| ----------------------- | --------------- | --------------------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `PUBLIC_APP_NAME`       | Publik          | Tidak (ada default)               | `Sonorous`                | Nama aplikasi yang ditampilkan pada UI dan title halaman.                         |
| `APP_ORIGIN`            | Server          | Tidak (ada default)               | `http://127.0.0.1:5173`   | Origin aplikasi untuk validasi callback/redirect pada tahap auth berikutnya.      |
| `ORIGIN`                | Server          | Ya saat produksi                  | `http://127.0.0.1:5173`   | Digunakan oleh `@sveltejs/adapter-node` untuk origin request & proteksi CSRF.     |
| `SPOTIFY_ENABLED`       | Server          | Tidak                             | `false`                   | Feature flag Spotify (`"true"` atau `"false"`).                                   |
| `YOUTUBE_ENABLED`       | Server          | Tidak                             | `false`                   | Feature flag YouTube (`"true"` atau `"false"`).                                   |
| `SPOTIFY_CLIENT_ID`     | Server          | Hanya jika `SPOTIFY_ENABLED=true` | —                         | Client ID aplikasi Spotify OAuth (tahap integrasi Spotify).                       |
| `SPOTIFY_CLIENT_SECRET` | Server (Secret) | Hanya jika `SPOTIFY_ENABLED=true` | —                         | Client secret Spotify OAuth (tahap integrasi Spotify).                            |
| `SPOTIFY_REDIRECT_URI`  | Server          | Hanya jika `SPOTIFY_ENABLED=true` | —                         | URL callback OAuth Spotify (`http://` atau `https://`).                           |
| `YOUTUBE_API_KEY`       | Server (Secret) | Hanya jika `YOUTUBE_ENABLED=true` | —                         | API key YouTube Data API (tahap integrasi YouTube).                               |
| `SESSION_DATABASE_URL`  | Server          | Disiapkan untuk tahap berikutnya  | `file:./data/sonorous.db` | Lokasi database sesi di tahap auth. **Tidak** membuka koneksi DB secara otomatis. |
| `SESSION_SECRET`        | Server (Secret) | Disiapkan untuk tahap berikutnya  | —                         | Secret penandatanganan sesi; diisi otomatis oleh `npm run setup:env`.             |
| `TOKEN_ENCRYPTION_KEY`  | Server (Secret) | Disiapkan untuk tahap berikutnya  | —                         | Kunci enkripsi token server-side; diisi otomatis oleh `npm run setup:env`.        |
| `LOG_LEVEL`             | Server          | Tidak                             | `info`                    | Salah satu dari `debug`, `info`, `warn`, `error`.                                 |

## Aturan Validasi

1. **Boolean eksplisit:** Hanya string `"true"` dan `"false"` yang valid. String `"false"` selalu diparse menjadi `false` (tidak pernah dianggap truthy). Nilai lain seperti `"yes"` atau `"1"` menghasilkan `EnvConfigError`.
2. **URL eksplisit:** `APP_ORIGIN`, `ORIGIN`, dan `SPOTIFY_REDIRECT_URI` divalidasi harus berupa URL `http://` atau `https://` yang valid.
3. **Validasi kondisional provider:**
   - Saat `SPOTIFY_ENABLED=false`, kredensial Spotify tidak diwajibkan.
   - Saat `SPOTIFY_ENABLED=true`, `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, dan `SPOTIFY_REDIRECT_URI` wajib valid.
   - Saat `YOUTUBE_ENABLED=false`, `YOUTUBE_API_KEY` tidak diwajibkan.
   - Saat `YOUTUBE_ENABLED=true`, `YOUTUBE_API_KEY` wajib diisi.
4. **Error aman tanpa kebocoran secret:** `EnvConfigError` hanya mencantumkan nama variabel yang bermasalah dan alasan validasinya. Nilai mentah variabel tidak pernah dimasukkan ke pesan error, log, bundle, atau response API.
5. **Tidak ada koneksi database otomatis:** Keberadaan `SESSION_DATABASE_URL` tidak membuka koneksi database pada tahap fondasi.

## Pengelolaan Secret

- Jalankan `npm run setup:env` untuk membuat `.env` lokal dari `.env.example`.
- Script menggunakan `crypto.randomBytes(32).toString('hex')` untuk menghasilkan `SESSION_SECRET` dan `TOKEN_ENCRYPTION_KEY` tanpa mencetak nilainya ke terminal.
- Pada sistem POSIX, file `.env` dibuat dengan permission `0600`.
- File `.env` dan `.env.*` diabaikan oleh `.gitignore`; hanya `.env.example` yang di-commit.
- Jangan pernah menaruh secret di variabel berawalan `PUBLIC_`, di response `/api/health`, atau di `localStorage`.

## Perbedaan Build vs Runtime

- Konfigurasi dibaca saat runtime di server (`process.env`), sehingga nilai environment **tidak di-inline saat build** dan tidak pernah masuk ke client bundle.
- `npm run build` dapat dijalankan tanpa secret produksi dan tanpa file `.env`.
- Saat **development** (`npm run dev`), Vite otomatis membaca `.env` lokal.
- Saat **produksi** (`npm run start` / `node build`), Node.js tidak otomatis memuat `.env`. Gunakan variabel environment sistem/container atau jalankan:
  ```bash
  node --env-file=.env build
  ```
