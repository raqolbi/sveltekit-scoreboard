# Cara kerja

[English](how-it-works.md) · **Bahasa Indonesia**

Tur kode untuk yang baru membuka proyek ini. Setiap langkah menyebut file yang perlu dibaca berikutnya. Seri [Belajar SvelteKit dari Nol](https://raqolbi.my.id/id/notes/series/sveltekit/) membangun semuanya satu bagian demi satu bagian.

## Bagian-bagiannya

```text
browser
   │  halaman HTML, kiriman form, file CSV
   ▼
server SvelteKit (repo ini)
   │  src/hooks.server.ts    tiap request: request ID, header, log
   │  src/routes/...         halaman, fungsi load-nya, form action
   │  src/lib/server/api.ts  satu-satunya kode yang memanggil API
   ▼
API Go (go-scoreboard) ──► PostgreSQL
```

- `src/lib/scores.ts` menjelaskan apa itu skor dan papan. Server dan browser sama-sama memakainya, jadi isinya tidak ada yang rahasia.
- `src/lib/server/` berisi kode yang hanya berjalan di server: klien API dan cookie nama pemain. SvelteKit menolak mengirim apa pun yang ada di folder `server` ke browser.
- `src/lib/game/` adalah game dari seri Svelte 5, dengan satu tambahan: snippet `afterWin` yang diisi halaman play dengan form penyimpan skor.
- `src/routes/` memetakan alamat ke file. Satu folder adalah satu bagian alamat; `+page.svelte` menggambar halaman, `+page.server.ts` memuat datanya dan menangani form-nya, `+server.ts` menjawab dengan sesuatu yang bukan halaman.

## Perjalanan satu halaman

Yang terjadi saat seseorang membuka `/scores/easy?limit=25`:

1. **`handle` berjalan lebih dulu** (`src/hooks.server.ts`). Ia memberi request sebuah ID, atau memakai ID yang sudah dipasang proxy di depannya.
2. **Router memilih rute.** `src/routes/scores/[board=board]` cocok, karena matcher di `src/params.ts` menerima `easy`. `/scores/medium` tidak cocok dengan apa pun dan menjadi 404.
3. **`load` berjalan di server** (`[board=board]/+page.server.ts`). Ia membaca `?limit`, lalu memanggil `topScores` di `src/lib/server/api.ts`.
4. **`handleFetch` menambahkan dua header** ke panggilan itu: request ID yang sama, dan alamat pengunjung di `X-Forwarded-For`, supaya API Go mencatat ID yang sama dan membatasi skor per pengunjung.
5. **Halaman digambar** (`+page.svelte` dengan `ScoreTable.svelte`) dan dikirim sebagai HTML. Lalu browser memuat JavaScript-nya dan halaman menjadi interaktif. Tautan ke halaman lain kini hanya memuat datanya.
6. **`handle` selesai**: ia menambahkan header keamanan dan menulis satu baris log berisi status dan lamanya.

Kalau API mati, `topScores` melempar `ApiError`, `asPageError` mengubahnya menjadi 503, dan `src/routes/+error.svelte` menampilkan pesannya beserta request ID.

## Perjalanan satu skor

1. Game dimenangkan; dialog menang menampilkan `SubmitScore.svelte` (di `src/routes/play/`).
2. Form dikirim ke `?/submit`. `enhance` mengirimnya di latar belakang, jadi game tetap di layar.
3. Action `submit` di `play/+page.server.ts` memeriksa nama, lalu memanggil `addScore`.
4. API Go memeriksa semuanya lagi dan menyimpan skor. Penolakan kembali sebagai `fail(...)` dengan pesan untuk pemain; kalau berhasil, cookie `player` diisi dan skor yang tersimpan dikembalikan.

## Tempat mengubah sesuatu

| Untuk mengubah | Lihat di |
| --- | --- |
| Alamat API | `SCOREBOARD_API_URL` (`.env` saat pengembangan, `/etc/scoreboard-site/env` di server); diperiksa di `src/env.ts` |
| Isi halaman | `src/routes/**/+page.svelte`, `src/lib/components/` |
| Data yang didapat halaman | fungsi `load` di sebelahnya |
| Header dan log | `src/hooks.server.ts` |
| Cara game dimainkan | `src/lib/game/` |
