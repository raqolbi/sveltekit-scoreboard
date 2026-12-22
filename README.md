# Scoreboard · SvelteKit

**English** · [Bahasa Indonesia](README.id.md)

The website for the [memory card game](https://github.com/raqolbi/svelte5-memory-game): play the game, save your score, and see the best players on each board. Built with SvelteKit, on top of the [Go scoreboard API](https://github.com/raqolbi/go-scoreboard).

## What is this?

1. **A real website.** Pages drawn on the server, a form that saves scores and still works without JavaScript on its own, a CSV download, error pages, security headers, request IDs shared with the API, end-to-end tests in a real browser, and a Node.js server ready to run behind Caddy.
2. **A project to learn from.** It is the example app for the series [SvelteKit from Scratch](https://raqolbi.my.id/notes/series/sveltekit/) on raqolbi.my.id, for readers who finished the [Svelte 5 series](https://raqolbi.my.id/notes/series/svelte5/). Every step of the series has a git tag (`part-01` to `part-18`).

The browser only ever talks to this site. The site's server talks to the Go API, which keeps the scores in PostgreSQL.

```text
browser ──> SvelteKit (this repo, port 3000) ──> Go API (port 8080) ──> PostgreSQL
```

## Run it on your computer

You need [Node.js](https://nodejs.org/) 24 or newer (`node --version`) and the Go API running on port 8080. Its [README](https://github.com/raqolbi/go-scoreboard#run-it-on-your-computer) explains how to start it.

```sh
git clone https://github.com/raqolbi/sveltekit-scoreboard.git
cd sveltekit-scoreboard
npm install
cp .env.example .env   # the address of the Go API
npm run dev
```

Open http://localhost:5173.

## Settings

| Variable | Meaning |
| --- | --- |
| `SCOREBOARD_API_URL` | Address of the Go API, for example `http://127.0.0.1:8080`. Required. |
| `PORT`, `HOST` | Where the built server listens (default `3000` on all addresses). |
| `ORIGIN` | The address people type, for example `https://play.example.com`. |
| `ADDRESS_HEADER`, `XFF_DEPTH` | Behind Caddy: `X-Forwarded-For` and `1`, so the site sees each visitor's real address. |

During `npm run dev`, `npm run build` and `npm run preview` the variables come from `.env`. The built server reads only real environment variables; `node --env-file=.env build` loads the file for a quick try.

## Checks

```sh
npm run check        # TypeScript and Svelte
npm run test:unit    # Vitest
npm run test:e2e     # Playwright, against a fake API (run `npx playwright install chromium` once)
```

The end-to-end tests start `tests/fake-api.ts`, a small stand-in for the Go API, so they need no Go and no database. GitHub runs all of them on every push.

## What's inside

```text
src/
  env.ts                 the environment variables, checked at start
  params.ts              [board=board] only matches easy and hard
  hooks.server.ts        request ID, security headers, logging, calls to the API
  lib/
    scores.ts            the Score type and the boards, shared everywhere
    csv.ts               turns rows into a safe CSV file
    game/                the game from the Svelte 5 series
    components/          ScoreTable
    server/api.ts        the only code that calls the Go API
    server/player.ts     the player-name cookie
  routes/
    +page.*              home: the top five of each board
    play/                the game, and the form action that saves a score
    scores/[board=board] a whole board, with ?limit
    scores/[board=board].csv   the same board as a CSV file
    how-to-play/         the rules, prerendered at build time
tests/                   end-to-end tests and the fake API
deploy/                  systemd unit, settings and Caddyfile for a Linux server
```

## How the code fits together

[docs/how-it-works.md](docs/how-it-works.md) follows one page and one score through the code.

## Putting it on a server

`npm run build` makes a Node.js server in `build/`. Copy `build/` and `package.json` to the server and run `node build` with the settings above. The files in [deploy/](deploy/) set that up with systemd and Caddy, next to the Go API; part 18 of the series walks through it.

## License

[MIT](LICENSE)
