# NimeDB Frontend

Frontend React JS untuk aplikasi katalog dan komunitas anime NimeDB. Tampilan menggunakan tema hijau tua dan seluruh data pada tahap ini masih berupa mock data di sisi frontend.

## Menjalankan proyek

```bash
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan oleh Vite, biasanya `http://localhost:5173`.

## Akun demo

- Email: `demo@nimedb.id`
- Password: `nimedb123`

## Halaman yang tersedia

- Beranda dan anime trending
- Katalog anime dengan search, filter, dan sort
- Detail anime, progres tontonan, favorit, review, dan diskusi
- My Anime List
- Forum dan detail thread
- Profil pengguna
- Login, registrasi, dan lupa password
- Dashboard promosi untuk produser atau studio

## Struktur utama

```text
src/
├── components/     Komponen UI yang digunakan ulang
├── context/        State global dan simulasi operasi CRUD
├── data/           Mock data anime, review, dan forum
├── hooks/          Navigasi client-side tanpa dependency router
├── pages/          Seluruh halaman NimeDB
├── App.jsx         Pemetaan route
├── main.jsx        Entry point React
└── styles.css      Design system dan responsive layout
```

## Integrasi backend berikutnya

Operasi yang saat ini menggunakan local state dan `localStorage` berada di `src/context/AppContext.jsx`. Saat backend Express JS sudah tersedia, fungsi seperti `login`, `register`, `addToList`, `addReview`, `addThread`, dan `createCampaign` dapat diganti dengan request ke REST API.
