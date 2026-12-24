# Dokumentasi Instalasi dan Pengembangan NimeDB

Panduan ini ditujukan untuk anggota tim yang baru melakukan clone dan ingin menjalankan atau mengembangkan NimeDB di laptop masing-masing.

- Repository: [Lyon-Athaly/NimeDB](https://github.com/Lyon-Athaly/NimeDB)
- Frontend production: [nimedb-web.vercel.app](https://nimedb-web.vercel.app/)
- Backend production: [nime-db.vercel.app/api](https://nime-db.vercel.app/api)
- Konfigurasi diperiksa pada **24 Desember 2026**, berdasarkan commit `1fe2810`.

Letakkan file ini di **root repository**, sejajar dengan folder `frontend` dan `backend`.

## Daftar isi

- [Gambaran proyek](#1-gambaran-proyek)
- [Persiapan](#2-persiapan)
- [Clone repository](#3-clone-repository)
- [Database MySQL lokal](#4-buat-database-mysql-lokal)
- [Instalasi backend](#5-konfigurasi-dan-instalasi-backend)
- [Sinkronisasi katalog anime](#6-isi-katalog-anime-dari-kitsu)
- [Instalasi frontend](#7-konfigurasi-dan-instalasi-frontend)
- [Menjalankan proyek sehari-hari](#8-menjalankan-proyek-pada-hari-berikutnya)
- [Alur kerja tim](#9-alur-kerja-tim)
- [Status integrasi fitur](#10-status-integrasi-fitur)
- [Deployment Vercel dan Railway](#11-catatan-deployment-vercel-dan-railway)
- [Masalah yang sering ditemui](#12-masalah-yang-sering-ditemui)
- [Referensi](#13-referensi)

## 1. Gambaran proyek

NimeDB adalah aplikasi katalog dan komunitas anime untuk tugas proyek kuliah. Frontend React mengambil katalog dari Express API. Backend menggunakan Prisma untuk mengakses MySQL dan mengambil data anime asli dari Kitsu melalui endpoint sinkronisasi.

| Komponen | Teknologi / lokasi |
| --- | --- |
| Frontend | React JS dan Vite, folder `frontend` |
| Backend | Express JS dan TypeScript, folder `backend` |
| Database | MySQL |
| ORM | Prisma ORM 7 |
| Sumber katalog | Kitsu API |
| Deployment yang digunakan | Vercel untuk frontend dan backend; Railway untuk MySQL |

**Setiap pengembang menggunakan database lokal sendiri.** Clone repository membawa kode dan migration, tetapi tidak membawa isi database, `node_modules`, atau kredensial `.env`. Akun Railway dan Vercel tidak diperlukan untuk menjalankan proyek secara lokal.

### Struktur yang perlu diketahui

| Path dari root repository | Fungsi |
| --- | --- |
| `backend/src/` | Kode Express, konfigurasi, middleware, dan modul API |
| `backend/.env.example` | Contoh konfigurasi backend yang dapat disalin |
| `backend/.env` | Konfigurasi pribadi backend, dibuat setelah clone |
| `backend/prisma7.config.ts` | Konfigurasi Prisma CLI dan sumber `DATABASE_URL` |
| `backend/prisma/schema.prisma` | Model dan relasi database |
| `backend/prisma/migrations/` | Riwayat perubahan struktur database yang ikut Git |
| `backend/generated/prisma/` | Prisma Client hasil generate |
| `backend/package-lock.json` | Versi dependencies backend untuk instalasi konsisten |
| `frontend/src/` | Halaman, komponen, state, dan layanan API React |
| `frontend/src/services/api.js` | Pembaca `VITE_API_BASE_URL` dan pemanggil backend |
| `frontend/.env` | Konfigurasi pribadi frontend, dibuat manual |
| `frontend/vercel.json` | Rewrite halaman SPA untuk deployment Vercel |
| `frontend/package-lock.json` | Versi dependencies frontend untuk instalasi konsisten |

Repository ini memiliki dua aplikasi dengan `package.json` masing-masing. Jalankan perintah npm dari folder aplikasi yang sesuai.

## 2. Persiapan

Siapkan perangkat lunak berikut:

| Perangkat lunak | Keterangan |
| --- | --- |
| Git | Untuk clone dan kolaborasi repository |
| Node.js | Disarankan **24.x LTS**, gunakan patch terbaru pada seri tersebut |
| npm | Gunakan npm yang disertakan bersama Node.js |
| MySQL | Disarankan MySQL **8.4 LTS**, atau MySQL 8.x yang sudah tersedia |
| Editor | Misalnya Visual Studio Code |
| Browser | Chrome, Edge, Firefox, atau browser modern lainnya |

Node.js 24.x dipilih sebagai acuan karena termasuk versi yang didukung Prisma 7. Versi dependency proyek akan mengikuti `package-lock.json` saat menjalankan `npm ci`.

Periksa instalasi dari terminal:

```bash
git --version
node --version
npm --version
```

Pastikan layanan MySQL berjalan dan Anda mengetahui username, password, serta port-nya. Port MySQL yang digunakan dalam contoh adalah `3306`.

**Catatan terminal:** contoh `copy` di bawah menggunakan Windows Command Prompt (CMD). Alternatif macOS/Linux disediakan pada langkah terkait. Jika memakai Windows PowerShell dan `curl` menjadi alias PowerShell, gunakan `curl.exe` untuk perintah curl dalam dokumen ini.

## 3. Clone repository

Buka terminal pada folder tempat proyek akan disimpan, lalu jalankan:

```bash
git clone https://github.com/Lyon-Athaly/NimeDB.git
cd NimeDB
```

Folder `NimeDB` ini disebut **root repository** pada langkah berikutnya. Lokasinya boleh berbeda di setiap laptop, misalnya `D:\NimeDB`.

Jika akan berkontribusi, pastikan akun GitHub Anda memiliki akses menulis atau gunakan fork dan Pull Request. Proyek sudah berisi konfigurasi Vite dan Prisma; proses clone tidak perlu diikuti `npm create vite` atau `prisma init`.

## 4. Buat database MySQL lokal

Gunakan MySQL Workbench, klien database pilihan Anda, atau MySQL CLI untuk menjalankan SQL berikut:

```sql
CREATE DATABASE IF NOT EXISTS nimedb
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Untuk membuka MySQL CLI dari terminal, contoh perintahnya:

```bash
mysql -u root -p
```

Masukkan password MySQL saat diminta. Setelah menjalankan SQL, ketik `exit` untuk kembali ke terminal sistem. Jika perintah `mysql` tidak dikenali, jalankan SQL melalui MySQL Workbench atau tambahkan folder `bin` MySQL ke PATH.

Nama database dalam panduan adalah `nimedb`. Jika memilih nama lain, sesuaikan bagian terakhir `DATABASE_URL` pada langkah berikutnya. Akun MySQL yang dipakai harus dapat membuat dan mengubah tabel pada database tersebut.

## 5. Konfigurasi dan instalasi backend

### 5.1 Buat file environment

Dari **root repository**, masuk ke backend:

```bash
cd backend
```

Untuk instalasi pertama, salin contoh environment.

Windows CMD:

```bat
copy .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Buka `backend/.env` di editor dan sesuaikan isinya:

```env
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:5173
DATABASE_URL="mysql://root:GANTI_PASSWORD_MYSQL@127.0.0.1:3306/nimedb"
KITSU_API_URL=https://kitsu.io/api/edge
KITSU_TIMEOUT_MS=10000
SYNC_SECRET=GANTI_DENGAN_HASIL_RANDOM
```

| Variabel | Penjelasan |
| --- | --- |
| `NODE_ENV` | Gunakan `development` untuk pengembangan lokal |
| `PORT` | Port backend; contoh menggunakan `3000` |
| `CORS_ORIGIN` | Alamat frontend yang boleh memanggil API, tanpa `/` di akhir |
| `DATABASE_URL` | Username, password, host, port, dan nama database MySQL lokal |
| `KITSU_API_URL` | Alamat dasar API Kitsu yang dipakai backend |
| `KITSU_TIMEOUT_MS` | Batas waktu satu permintaan Kitsu dalam milidetik |
| `SYNC_SECRET` | Nilai rahasia untuk endpoint sinkronisasi katalog |

Ganti username `root` dan `GANTI_PASSWORD_MYSQL` sesuai akun MySQL Anda. Karakter khusus pada username/password dalam URL perlu di-encode, misalnya `@` menjadi `%40`, `#` menjadi `%23`, dan `%` menjadi `%25`.

Untuk membuat `SYNC_SECRET` lokal, jalankan:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Salin hasilnya sebagai nilai `SYNC_SECRET` pada `.env`. Konfigurasi tiap pengembang boleh menggunakan secret yang berbeda.

Pastikan hanya ada **satu `DATABASE_URL`** dalam file. Buat `.env` sebelum instalasi dependencies karena script `postinstall` menjalankan Prisma.

### 5.2 Pasang dependencies

Masih dari folder **`backend`**, jalankan:

```bash
npm ci --include=dev
```

`npm ci` memasang dependency sesuai lockfile. Script `postinstall` proyek otomatis menjalankan `prisma generate --config=prisma7.config.ts` untuk membuat Prisma Client di `backend/generated/prisma`.

### 5.3 Terapkan migration yang sudah ada

```bash
npx prisma migrate deploy --config=prisma7.config.ts
npx prisma migrate status --config=prisma7.config.ts
```

Periksa baris `Datasource`: untuk panduan lokal ini, database harus mengarah ke host lokal dan database `nimedb` yang baru dibuat.

Pada clone pertama, `migrate deploy` menerapkan migration yang sudah tersedia di repository. Perintah ini tidak membuat migration baru dan tidak memerlukan shadow database. Pesan tidak ada migration tertunda berarti struktur database sudah mengikuti riwayat migration yang tersedia.

**Migration membuat struktur tabel; katalog anime baru diisi pada langkah sinkronisasi.**

Jika Prisma Client perlu dibuat ulang secara manual:

```bash
npm run prisma:generate
```

### 5.4 Jalankan backend

```bash
npm run dev
```

Biarkan terminal ini terbuka. Backend secara default berjalan di `http://localhost:3000`.

Buka [http://localhost:3000/api/health](http://localhost:3000/api/health) di browser. Respons harus memuat:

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

Respons sebenarnya juga memuat waktu respons dan timestamp. Endpoint ini menjalankan query ke database, sehingga `database: connected` menjadi pemeriksaan awal koneksi MySQL.

Membuka `http://localhost:3000/` dapat menghasilkan `ROUTE_NOT_FOUND`. Gunakan `/api` untuk pesan sambutan atau `/api/health` untuk pengujian koneksi.

## 6. Isi katalog anime dari Kitsu

Biarkan backend berjalan, lalu buka **terminal kedua**. Perintah curl dapat dijalankan dari folder mana saja.

Ganti `GANTI_DENGAN_SYNC_SECRET_LOKAL` dengan nilai `SYNC_SECRET` di `backend/.env`, kemudian jalankan sebagai satu baris:

```bash
curl -X POST "http://localhost:3000/api/sync/kitsu/anime?pages=1" -H "x-sync-secret: GANTI_DENGAN_SYNC_SECRET_LOKAL"
```

Pada Windows PowerShell, gunakan `curl.exe` jika diperlukan. Pengguna Postman dapat mengirim method `POST` ke URL yang sama dan menambahkan header `x-sync-secret`. Request ini tidak memerlukan body.

Satu halaman mengambil **maksimal 20 anime**. Periksa objek `data` dalam hasil sinkronisasi:

| Field | Arti |
| --- | --- |
| `status` | `SUCCESS`, `PARTIAL`, atau `FAILED` |
| `fetchedCount` | Jumlah anime yang diterima dari Kitsu |
| `createdCount` | Jumlah anime baru yang berhasil disimpan |
| `updatedCount` | Jumlah anime lama yang berhasil diperbarui |
| `failedCount` | Jumlah anime yang gagal disimpan |
| `cursor` | Offset berikutnya untuk melanjutkan pengambilan data |
| `errorMessage` | Rincian kegagalan, jika ada |

`success: true` pada respons HTTP belum menjamin seluruh anime tersimpan. Pastikan juga `data.status` dan jumlah kegagalannya. Jika hasil `PARTIAL`, periksa `errorMessage` sebelum melanjutkan pengambilan data berikutnya.

Buka [http://localhost:3000/api/anime](http://localhost:3000/api/anime). Properti `data` seharusnya mulai berisi anime dan `meta.total` lebih dari nol.

Untuk mengambil halaman berikutnya, gunakan offset dari `data.cursor`. Contoh jika cursor sebelumnya bernilai `20`:

```bash
curl -X POST "http://localhost:3000/api/sync/kitsu/anime?pages=1&offset=20" -H "x-sync-secret: GANTI_DENGAN_SYNC_SECRET_LOKAL"
```

Mengambil hasil pencarian tertentu juga tersedia:

```bash
curl -X POST "http://localhost:3000/api/sync/kitsu/anime?pages=1&q=naruto" -H "x-sync-secret: GANTI_DENGAN_SYNC_SECRET_LOKAL"
```

Anime dicocokkan melalui ID Kitsu. Pengulangan sinkronisasi memperbarui anime yang sudah ada. Setiap pengembang perlu melakukan sinkronisasi ke database lokalnya sendiri; data dari deployment online tidak otomatis ikut saat clone.

## 7. Konfigurasi dan instalasi frontend

Gunakan terminal kedua pada **root repository**, lalu masuk ke frontend:

```bash
cd frontend
```

Buat file baru bernama **`.env`** di folder tersebut. Pada revisi yang didokumentasikan, `frontend/.env.example` belum tersedia, jadi buat file ini langsung melalui editor.

Isi `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Akhiran `/api` wajib disertakan karena frontend menambahkan path seperti `/anime` ke alamat tersebut. File `.env` frontend dan backend adalah dua file berbeda. Frontend hanya memerlukan alamat API ini untuk koneksi katalog.

Pasang dependencies dan jalankan Vite:

```bash
npm ci
npm run dev
```

Buka [http://localhost:5173](http://localhost:5173). Pastikan alamat yang ditampilkan Vite menggunakan port yang sama dengan `CORS_ORIGIN` backend. Jika Vite memakai `5174` karena `5173` sudah digunakan, hentikan proses lama atau sesuaikan `CORS_ORIGIN` dengan port baru, lalu restart backend.

Jika `.env` frontend berubah, hentikan Vite dengan `Ctrl + C`, kemudian jalankan `npm run dev` kembali.

### Pemeriksaan instalasi berhasil

- MySQL dan kedua terminal server tetap berjalan.
- `/api/health` menghasilkan `success: true` dan `database: connected`.
- `/api/anime` berisi data hasil sinkronisasi.
- Frontend menampilkan katalog dan dapat membuka detail anime.
- Pencarian dapat menemukan judul yang sudah ada di database lokal. Pencarian katalog tidak otomatis mengimpor judul baru dari Kitsu.

## 8. Menjalankan proyek pada hari berikutnya

Nyalakan layanan MySQL. Buka dua terminal yang masing-masing dimulai dari root repository.

**Terminal backend:**

```bash
cd backend
npm run dev
```

**Terminal frontend:**

```bash
cd frontend
npm run dev
```

Instalasi dependencies dan sinkronisasi katalog tidak perlu diulang setiap kali menjalankan aplikasi. Ulangi instalasi ketika dependency berubah, dan sinkronisasi ketika ingin menambah atau memperbarui katalog.

### Script dan pemeriksaan kode

| Jalankan dari | Perintah | Fungsi |
| --- | --- | --- |
| `backend` | `npm run dev` | Server development dengan pemantauan perubahan |
| `backend` | `npm run prisma:generate` | Membuat ulang Prisma Client |
| `backend` | `npm run typecheck` | Memeriksa tipe TypeScript |
| `backend` | `npm test` | Menjalankan pengujian yang tersedia pada modul backend |
| `backend` | `npm run build` | Generate Prisma Client dan kompilasi ke `dist` |
| `backend` | `npm start` | Menjalankan hasil build; lakukan build terlebih dahulu |
| `backend` | `npm run prisma:studio` | Membuka antarmuka untuk melihat database yang dikonfigurasi |
| `frontend` | `npm run dev` | Menjalankan Vite development server |
| `frontend` | `npm run build` | Membuat hasil build frontend di `dist` |
| `frontend` | `npm run preview` | Melihat hasil build frontend secara lokal |

Vite preview biasanya memakai port `4173`. Jika menguji frontend melalui preview, tambahkan origin preview ke `CORS_ORIGIN` backend, misalnya `http://localhost:5173,http://localhost:4173`, lalu restart backend.

## 9. Alur kerja tim

### Mulai mengerjakan fitur

Dari root repository, pastikan pekerjaan sebelumnya sudah disimpan dalam commit sebelum berpindah branch. Lalu jalankan:

```bash
git switch main
git pull --ff-only
git switch -c feat/nama-fitur
```

Kerjakan perubahan pada branch tersebut. Periksa perubahan dengan `git status` dan `git diff`, stage file yang memang akan dibagikan, buat commit, lalu push branch untuk membuat Pull Request.

### Setelah menarik perubahan dari teman

- Jika `package-lock.json` berubah, jalankan `npm ci` di aplikasi terkait. Untuk backend gunakan `npm ci --include=dev`.
- Jika ada migration baru, jalankan dari `backend`:

  ```bash
  npx prisma migrate deploy --config=prisma7.config.ts
  npm run prisma:generate
  ```

- Jika ada environment variable baru, perbarui `.env` pribadi berdasarkan contoh atau penjelasan perubahan teman.
- Restart server setelah perubahan konfigurasi.

### Jika mengubah struktur database

Edit `backend/prisma/schema.prisma`, lalu jalankan dari folder `backend` dengan `DATABASE_URL` yang menunjuk database development lokal:

```bash
npx prisma migrate dev --name nama_perubahan --config=prisma7.config.ts
npm run prisma:generate
```

`migrate dev` digunakan oleh pembuat perubahan schema. Perintah ini memerlukan shadow database; akun MySQL lokal perlu izin yang sesuai untuk membuatnya atau konfigurasi shadow database khusus. Lihat [panduan shadow database Prisma](https://www.prisma.io/docs/orm/prisma-migrate/understanding-prisma-migrate/shadow-database) jika muncul error `P3014`.

Commit perubahan `schema.prisma` beserta folder migration baru. Teman satu tim kemudian menerapkan migration tersebut dengan `migrate deploy`. Riwayat migration yang sudah diterapkan perlu dipertahankan; perubahan berikutnya dibuat sebagai migration baru.

### File yang dibagikan melalui Git

| Ikut commit | Tetap lokal / hasil generate |
| --- | --- |
| Source code dan dokumentasi | `.env` dan kredensial pribadi |
| `package.json` dan `package-lock.json` yang berubah | `node_modules/` |
| `prisma/schema.prisma` | `backend/generated/prisma/` |
| `prisma/migrations/`, termasuk migration lock | Folder `dist/` |
| Konfigurasi TypeScript, Prisma, dan Vercel | Log dan hasil sementara |
| `.env.example` yang berisi placeholder | Salinan database pribadi |

Jika menambahkan dependency baru, gunakan `npm install nama-paket` pada aplikasi yang membutuhkannya, kemudian commit perubahan `package.json` dan lockfile bersama-sama.

Sebelum membuat Pull Request, jalankan pemeriksaan yang sesuai. Untuk perubahan backend: `npm run typecheck`, `npm test`, dan `npm run build`. Untuk perubahan frontend: `npm run build`, lalu uji halaman yang diubah di browser.

## 10. Status integrasi fitur

Katalog, pencarian, filter, pagination, dan detail anime sudah memakai Express API dan MySQL.

Menurut implementasi dan README frontend saat panduan ini dibuat, login/registrasi, My List, review, forum, dan kampanye masih menggunakan `localStorage`. Data fitur tersebut tersimpan pada browser masing-masing dan belum menjadi data akun bersama melalui backend. Bedakan bagian ini saat mengerjakan integrasi modul baru atau menyiapkan pengujian.

## 11. Catatan deployment Vercel dan Railway

Bagian ini untuk anggota tim yang menangani deployment. Instalasi lokal pada bagian sebelumnya sudah cukup untuk pengembangan sehari-hari.

### Project Vercel

Gunakan dua project Vercel yang terhubung ke repository yang sama:

| Pengaturan | Backend | Frontend |
| --- | --- | --- |
| Root Directory | `backend` | `frontend` |
| Framework Preset | Express | Vite |
| Install Command | `npm ci --include=dev` | `npm ci` |
| Build Command | `npm run build` | `npm run build` |
| Output Directory | Bawaan, override nonaktif | `dist` |

Backend memiliki `export default app`, script generate Prisma, serta konfigurasi `typeRoots`. Frontend memiliki rewrite SPA dalam `vercel.json`. Konfigurasi ini sudah ada pada revisi yang diperiksa.

### Environment production

Masukkan melalui **Settings → Environment Variables** pada project yang sesuai, dengan scope **Production**.

| Project | Nama | Nilai |
| --- | --- | --- |
| Backend | `NODE_ENV` | `production` |
| Backend | `DATABASE_URL` | Connection URL publik MySQL Railway yang sebenarnya |
| Backend | `CORS_ORIGIN` | `https://nimedb-web.vercel.app` |
| Backend | `KITSU_API_URL` | `https://kitsu.io/api/edge` |
| Backend | `KITSU_TIMEOUT_MS` | `10000` |
| Backend | `SYNC_SECRET` | Secret production yang dikelola maintainer |
| Frontend | `VITE_API_BASE_URL` | `https://nime-db.vercel.app/api` |

Gunakan nilai tanpa tanda kutip pembungkus pada form Vercel. `CORS_ORIGIN` berisi origin frontend **tanpa `/` di akhir**. `VITE_API_BASE_URL` berisi alamat backend **dengan `/api`**. Jika domain project berubah, sesuaikan kedua nilai tersebut.

Variabel `VITE_` menjadi bagian dari kode yang dikirim ke browser. Simpan kredensial database dan `SYNC_SECRET` hanya pada backend.

Untuk akses dari laptop atau Vercel, gunakan nilai **`MYSQL_PUBLIC_URL` Railway yang sudah ter-resolve**, termasuk hostname dan port publiknya. Host `mysql.railway.internal` digunakan di jaringan internal Railway. Ekspresi referensi variabel Railway seperti `${{MYSQLUSER}}` tidak disalin mentah ke `.env` atau Vercel.

Terapkan migration production secara terencana dengan `prisma migrate deploy` dari lingkungan yang telah dikonfigurasi maintainer. Gunakan `migrate dev` pada database development. Isi database lokal tidak otomatis tersalin ke production.

Setelah mengubah environment di Vercel, buat deployment baru pada project terkait. Setelah perubahan kode, periksa bahwa commit yang dideploy sudah memuat perubahan tersebut; mengulang deployment dari commit lama akan menggunakan kode lama lagi.

Uji [health backend production](https://nime-db.vercel.app/api/health), lalu buka domain frontend production. Pengujian GET atau curl langsung belum membuktikan izin CORS browser sudah benar; uji juga permintaan melalui frontend.

## 12. Masalah yang sering ditemui

| Gejala | Pemeriksaan / tindakan |
| --- | --- |
| `node`, `npm`, atau `git` tidak dikenali | Periksa instalasi dan PATH, kemudian buka ulang terminal |
| `npm ci` gagal karena manifest dan lockfile berbeda | Periksa apakah `package.json` dan `package-lock.json` dari commit yang sama. Jika dependency sengaja berubah, pemilik perubahan memperbarui lockfile dengan `npm install` lalu ikut melakukan commit |
| `P1001: Can't reach database server` | Periksa layanan MySQL, host, port, dan `DATABASE_URL`. Untuk Railway dari laptop/Vercel, gunakan alamat publik |
| Prisma masih mengarah ke database lama | Periksa duplikasi `DATABASE_URL` di `.env`, folder kerja, dan environment variable terminal yang menimpa `.env` |
| `Cannot find module ...generated/prisma/client.js` atau `enums.js` | Jalankan `npm run prisma:generate` dari backend, lalu ulangi build |
| `TS2688: Cannot find type definition file for 'node'` | Pastikan dependencies development terpasang dan `compilerOptions` memiliki `types: ["node"]` serta `typeRoots: ["./node_modules/@types"]`. Pengaturan ini sudah tersedia di repo |
| `/api/health` mengembalikan `DATABASE_UNAVAILABLE` | Periksa koneksi dan kredensial database backend, lalu baca log backend |
| `/api/anime` berhasil tetapi `data: []` | Database dapat diakses, tetapi belum memiliki anime yang cocok. Lakukan sinkronisasi atau periksa filter pencarian |
| `SYNC_NOT_CONFIGURED` | Isi `SYNC_SECRET` di environment backend dan restart/redeploy backend |
| `INVALID_SYNC_SECRET` | Samakan header `x-sync-secret` dengan nilai pada backend yang sedang dipanggil |
| `KITSU_UNREACHABLE` / `KITSU_REQUEST_FAILED` | Periksa koneksi internet dan respons Kitsu. Mulai dengan `pages=1`, lalu baca pesan error backend |
| Sinkronisasi `PARTIAL` atau `FAILED` | Periksa `failedCount` dan `errorMessage`; data yang sukses dapat sudah tersimpan meski sebagian gagal |
| Frontend `Failed to fetch` | Periksa Request URL di DevTools → Network, alamat API dalam `.env`, dan koneksi backend. Pastikan frontend tidak memanggil localhost pada deployment online |
| Backend memberi `403 CORS_FORBIDDEN` | Samakan `CORS_ORIGIN` dengan origin frontend, tanpa `/` di akhir. Perhatikan perbedaan `localhost`, `127.0.0.1`, port, HTTP, dan HTTPS |
| Perubahan `.env` tidak terlihat | Restart server lokal. Di Vercel, redeploy project dengan environment yang diubah |
| `EADDRINUSE` atau Vite beralih ke port lain | Hentikan server lama atau pilih port lain dan sesuaikan alamat API/CORS |
| Vercel mengulang error setelah perbaikan kode | Periksa SHA commit pada log `Cloning`. Pilih deployment commit terbaru atau Create Deployment dari branch `main` |
| Detail halaman 404 ketika di-refresh di Vercel | Pastikan Root Directory frontend benar dan `frontend/vercel.json` ikut dalam commit |

Jika pernah mengatur `DATABASE_URL` menggunakan perintah `set` di **Windows CMD**, hapus override pada terminal tersebut sebelum menjalankan Prisma lagi:

```bat
set "DATABASE_URL="
```

Perintah itu menghapus nilai dari sesi terminal, sehingga konfigurasi dapat dibaca dari `.env`; file `.env` tidak dihapus. Jalankan perintah ini hanya ketika sedang menyelesaikan masalah override environment tersebut.

Peringatan `npm audit` perlu diperiksa dengan `npm audit`. Hindari menggunakan `npm audit fix --force` sebagai langkah umum untuk error build karena dapat membawa perubahan dependency yang tidak kompatibel. Jika muncul peringatan izin install script, periksa `allowScripts` pada `backend/package.json` dan versi paket yang disebut npm.

## 13. Referensi

- [Repository NimeDB](https://github.com/Lyon-Athaly/NimeDB)
- [Rilis Node.js](https://nodejs.org/en/about/previous-releases)
- [Prasyarat Prisma ORM](https://www.prisma.io/docs/orm/reference/system-requirements)
- [Prisma Migrate: development dan production](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production)
- [Prisma shadow database](https://www.prisma.io/docs/orm/prisma-migrate/understanding-prisma-migrate/shadow-database)
- [TypeScript typeRoots](https://www.typescriptlang.org/tsconfig/typeRoots.html)
- [Vite environment variables](https://vite.dev/guide/env-and-mode)
- [Vercel environment variables](https://vercel.com/docs/environment-variables)
- [Express di Vercel](https://vercel.com/docs/frameworks/backend/express)
- [MySQL di Railway](https://docs.railway.com/databases/mysql)
