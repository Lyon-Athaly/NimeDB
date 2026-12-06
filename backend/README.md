# NimeDB Backend

Backend REST API untuk NimeDB menggunakan Express 5, TypeScript, Prisma ORM 7,
MySQL, dan Kitsu sebagai sumber katalog anime.

## 1. Konfigurasi

Salin `.env.example` menjadi `.env`, lalu sesuaikan nilainya:

```env
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=mysql://root:password@localhost:3306/nimedb
KITSU_API_URL=https://kitsu.io/api/edge
KITSU_TIMEOUT_MS=10000
SYNC_SECRET=ganti-dengan-random-string-panjang
```

Jangan commit file `.env` ke Git.

## 2. Instalasi dan menjalankan server

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

Server berjalan pada `http://localhost:3000` jika `PORT` tidak diubah.

## 3. Uji koneksi server dan database

PowerShell:

```powershell
Invoke-RestMethod http://localhost:3000/api/health
```

Respons yang diharapkan:

```json
{
  "success": true,
  "data": {
    "service": "NimeDB API",
    "status": "healthy",
    "database": "connected"
  }
}
```

## 4. Mengambil data anime dari Kitsu

Endpoint sinkronisasi dilindungi oleh header `x-sync-secret`. Nilainya harus sama
dengan `SYNC_SECRET` pada `.env`.

PowerShell:

```powershell
$headers = @{ "x-sync-secret" = "nilai-SYNC_SECRET-anda" }

Invoke-RestMethod `
  -Method Post `
  -Uri "http://localhost:3000/api/sync/kitsu/anime?pages=1" `
  -Headers $headers
```

Satu halaman berisi maksimal 20 anime. Untuk percobaan awal, gunakan satu
halaman. Maksimal sepuluh halaman diperbolehkan dalam satu permintaan.

Sinkronisasi hasil pencarian tertentu:

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri "http://localhost:3000/api/sync/kitsu/anime?pages=1&q=naruto" `
  -Headers $headers
```

Sinkronisasi menggunakan `upsert`, sehingga menjalankan permintaan yang sama
tidak membuat anime duplikat. Hasil setiap proses dicatat dalam tabel
`sync_jobs`.

## 5. Endpoint katalog

| Method | Endpoint | Kegunaan |
| --- | --- | --- |
| `GET` | `/api/health` | Memeriksa API dan database |
| `GET` | `/api/anime` | Daftar anime lokal |
| `GET` | `/api/anime/:slug` | Detail anime berdasarkan slug |
| `POST` | `/api/sync/kitsu/anime` | Sinkronisasi katalog Kitsu |

Parameter `GET /api/anime`:

| Parameter | Contoh | Keterangan |
| --- | --- | --- |
| `page` | `1` | Nomor halaman |
| `limit` | `20` | Jumlah data, maksimal 50 |
| `q` | `naruto` | Pencarian judul |
| `type` | `TV` | TV, MOVIE, OVA, ONA, SPECIAL, MUSIC |
| `status` | `FINISHED` | FINISHED, CURRENT, UPCOMING, TBA |
| `season` | `SPRING` | WINTER, SPRING, SUMMER, FALL |
| `year` | `2024` | Tahun musim anime |
| `genre` | `action` | Slug genre |
| `sort` | `rating` | rating, popularity, newest, title, updated |

Contoh:

```text
GET http://localhost:3000/api/anime?page=1&limit=12&genre=action&sort=rating
GET http://localhost:3000/api/anime?q=cowboy
GET http://localhost:3000/api/anime/cowboy-bebop
```

## 6. Pemeriksaan kode

```bash
npm run typecheck
npm test
npm run build
```

Data Kitsu dinormalisasi sebelum disimpan. Skor 0–100 diubah menjadi 0–10,
kategori utama disimpan sebagai genre, dan kategori tematik disimpan sebagai
tag untuk mendukung Taste DNA dan NimeMatch pada tahap berikutnya.
