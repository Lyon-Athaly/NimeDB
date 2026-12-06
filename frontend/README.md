# NimeDB Frontend

Frontend React JS untuk aplikasi katalog dan komunitas anime NimeDB. Tampilan menggunakan tema hijau tua dan katalog anime diambil dari NimeDB Express API.

## Menjalankan proyek

```bash
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan oleh Vite, biasanya `http://localhost:5173`.

Backend harus berjalan di `http://localhost:3000`. Jika alamatnya berbeda, salin `.env.example` menjadi `.env` lalu ubah:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

## Halaman yang tersedia

- Beranda dengan data katalog aktual
- Katalog anime dengan search, filter, sort, dan pagination dari backend
- Detail anime dari Kitsu melalui NimeDB API
- Progres tontonan, favorit, review, dan diskusi lokal
- My Anime List
- Forum dan detail thread
- Profil pengguna
- Login, registrasi, dan lupa password
- Dashboard promosi untuk produser atau studio

## Struktur utama

```text
src/
├── components/     Komponen UI yang digunakan ulang
├── context/        State global katalog dan operasi lokal
├── hooks/          Navigasi client-side tanpa dependency router
├── pages/          Seluruh halaman NimeDB
├── services/       Client untuk NimeDB REST API
├── App.jsx         Pemetaan route
├── main.jsx        Entry point React
└── styles.css      Design system dan responsive layout
```

## Status integrasi

Katalog, pencarian, filter, pagination, dan detail anime sudah menggunakan backend. Login, registrasi, My List, review, forum, dan kampanye masih menggunakan `localStorage` sampai endpoint backend untuk modul tersebut selesai dibuat.
