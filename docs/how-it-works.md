# How it works

**English** · [Bahasa Indonesia](cara-kerja.md)

A tour of the code for someone who has just opened the project. Each step names the file to read next. The series [SvelteKit from Scratch](https://raqolbi.my.id/notes/series/sveltekit/) builds all of this one part at a time.

## The pieces

```text
browser
   │  HTML pages, form posts, the CSV file
   ▼
SvelteKit server (this repo)
   │  src/hooks.server.ts    every request: request ID, headers, log
   │  src/routes/...         pages, their load functions, the form action
   │  src/lib/server/api.ts  the only code that calls the API
   ▼
Go API (go-scoreboard) ──► PostgreSQL
```

- `src/lib/scores.ts` says what a score and a board are. Both the server and the browser use it, so it holds nothing secret.
- `src/lib/server/` holds code that only runs on the server: the API client and the player-name cookie. SvelteKit refuses to send anything in a `server` folder to the browser.
- `src/lib/game/` is the game from the Svelte 5 series, with one addition: an `afterWin` snippet that the play page fills with the save form.
- `src/routes/` maps addresses to files. A folder is a part of the address; `+page.svelte` draws the page, `+page.server.ts` loads its data and handles its forms, `+server.ts` answers with something that is not a page.

## A page's journey

What happens when someone opens `/scores/easy?limit=25`:

1. **`handle` runs first** (`src/hooks.server.ts`). It gives the request an ID, or keeps one that a proxy in front of it already set.
2. **The router picks a route.** `src/routes/scores/[board=board]` matches, because the matcher in `src/params.ts` accepts `easy`. `/scores/medium` would not match anything and become a 404.
3. **`load` runs on the server** (`[board=board]/+page.server.ts`). It reads `?limit`, then calls `topScores` in `src/lib/server/api.ts`.
4. **`handleFetch` adds two headers** to that call: the same request ID, and the visitor's address in `X-Forwarded-For`, so the Go API logs the same ID and limits scores per visitor.
5. **The page is drawn** (`+page.svelte` with `ScoreTable.svelte`) and sent as HTML. Then the browser loads the JavaScript and the page becomes interactive. Links to other pages now load only their data.
6. **`handle` finishes**: it adds the security headers and writes one log line with the status and time.

If the API is down, `topScores` throws an `ApiError`, `asPageError` turns it into a 503, and `src/routes/+error.svelte` shows the message with the request ID.

## A score's journey

1. The game is won; the win dialog shows `SubmitScore.svelte` (in `src/routes/play/`).
2. The form posts to `?/submit`. `enhance` sends it in the background, so the game stays on screen.
3. The `submit` action in `play/+page.server.ts` checks the name, then calls `addScore`.
4. The Go API checks everything again and saves the score. A refusal comes back as `fail(...)` with a message for the player; a success sets the `player` cookie and returns the saved score.

## Where to change things

| To change | Look in |
| --- | --- |
| The address of the API | `SCOREBOARD_API_URL` (`.env` in development, `/etc/scoreboard-site/env` on the server); checked in `src/env.ts` |
| What the pages show | `src/routes/**/+page.svelte`, `src/lib/components/` |
| Which data a page gets | the `load` function next to it |
| Headers and logging | `src/hooks.server.ts` |
| How the game plays | `src/lib/game/` |
