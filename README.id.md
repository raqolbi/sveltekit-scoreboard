# Papan Skor · SvelteKit

[English](README.md) · **Bahasa Indonesia**

Situs web untuk [game kartu memori](https://github.com/raqolbi/svelte5-memory-game): mainkan game-nya, simpan skor, dan lihat pemain terbaik di tiap papan. Dibuat dengan SvelteKit, di atas [API papan skor Go](https://github.com/raqolbi/go-scoreboard).

## Apa ini?

1. **Situs web sungguhan.** Halaman yang digambar di server, form penyimpan skor yang tetap jalan tanpa JavaScript, unduhan CSV, halaman error, header keamanan, request ID yang sama dengan API, tes end-to-end di browser sungguhan, dan server Node.js yang siap jalan di belakang Caddy.
2. **Proyek untuk belajar.** Ini aplikasi contoh untuk seri [Belajar SvelteKit dari Nol](https://raqolbi.my.id/id/notes/series/sveltekit/) di raqolbi.my.id, untuk pembaca yang sudah menamatkan [seri Svelte 5](https://raqolbi.my.id/id/notes/series/svelte5/). Tiap langkah seri punya tag git (`part-01` sampai `part-18`).

Browser hanya berbicara dengan situs ini. Server situs inilah yang berbicara dengan API Go, dan API Go menyimpan skor di PostgreSQL.

```text
browser ──> SvelteKit (repo ini, port 3000) ──> API Go (port 8080) ──> PostgreSQL
```

## Menjalankan di komputer Anda

Anda butuh [Node.js](https://nodejs.org/) 24 atau lebih baru (`node --version`) dan API Go yang berjalan di port 8080. [README-nya](https://github.com/raqolbi/go-scoreboard/blob/main/README.id.md) menjelaskan cara menyalakannya.

```sh
git clone https://github.com/raqolbi/sveltekit-scoreboard.git
cd sveltekit-scoreboard
npm install
cp .env.example .env   # alamat API Go
npm run dev
```

Buka http://localhost:5173.

## Pengaturan

| Variabel | Arti |
| --- | --- |
| `SCOREBOARD_API_URL` | Alamat API Go, misalnya `http://127.0.0.1:8080`. Wajib. |
| `PORT`, `HOST` | Tempat server hasil build mendengarkan (bawaan `3000` di semua alamat). |
| `ORIGIN` | Alamat yang diketik orang, misalnya `https://play.example.com`. |
| `ADDRESS_HEADER`, `XFF_DEPTH` | Di belakang Caddy: `X-Forwarded-For` dan `1`, supaya situs melihat alamat asli tiap pengunjung. |

Saat `npm run dev`, `npm run build`, dan `npm run preview`, variabel diambil dari `.env`. Server hasil build hanya membaca variabel lingkungan sungguhan; `node --env-file=.env build` memuat file itu untuk mencoba sebentar.

## Pemeriksaan

```sh
npm run check        # TypeScript dan Svelte
npm run test:unit    # Vitest
npm run test:e2e     # Playwright, memakai API palsu (jalankan `npx playwright install chromium` sekali)
```

Tes end-to-end menyalakan `tests/fake-api.ts`, pengganti kecil untuk API Go, jadi tidak butuh Go maupun database. GitHub menjalankan semuanya di setiap push.

## Isinya

```text
src/
  env.ts                 variabel lingkungan, diperiksa saat mulai
  params.ts              [board=board] hanya cocok dengan easy dan hard
  hooks.server.ts        request ID, header keamanan, log, panggilan ke API
  lib/
    scores.ts            tipe Score dan daftar papan, dipakai di mana-mana
    csv.ts               mengubah baris menjadi file CSV yang aman
    game/                game dari seri Svelte 5
    components/          ScoreTable
    server/api.ts        satu-satunya kode yang memanggil API Go
    server/player.ts     cookie nama pemain
  routes/
    +page.*              beranda: lima teratas tiap papan
    play/                game-nya, dan form action yang menyimpan skor
    scores/[board=board] satu papan utuh, dengan ?limit
    scores/[board=board].csv   papan yang sama sebagai file CSV
    how-to-play/         aturan main, di-prerender saat build
tests/                   tes end-to-end dan API palsu
deploy/                  unit systemd, pengaturan, dan Caddyfile untuk server Linux
```

## Cara kodenya tersusun

[docs/cara-kerja.md](docs/cara-kerja.md) mengikuti satu halaman dan satu skor melewati kodenya.

## Menaruhnya di server

`npm run build` membuat server Node.js di `build/`. Salin `build/` dan `package.json` ke server lalu jalankan `node build` dengan pengaturan di atas. File di [deploy/](deploy/) menyiapkannya dengan systemd dan Caddy, berdampingan dengan API Go; bagian 18 seri ini membahasnya langkah demi langkah.

## Lisensi

[MIT](LICENSE)
