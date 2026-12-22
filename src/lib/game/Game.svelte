<!-- The whole game, from the Svelte 5 series. It owns the state that several parts share
     (the current game, the chosen board, the best scores) and decides which screen to show.
     The site adds one thing: an `afterWin` snippet, shown in the win dialog. -->
<script lang="ts">
  import { loadBest, saveBest, type BestScores } from './best-scores';
  import Board from './Board.svelte';
  import { LEVELS, type Level } from './deck';
  import { MemoryGame, type FinishedGame } from './game.svelte';
  import type { Snippet } from 'svelte';
  import { setTexts, TEXTS, type Lang } from './i18n';
  import Menu from './Menu.svelte';
  import Modal from './Modal.svelte';
  import Stats from './Stats.svelte';

  // Whoever places the game on a page can choose its language: <Game lang="id" />,
  // and add something to the win dialog with an `afterWin` snippet.
  let { lang = 'en', afterWin }: { lang?: Lang; afterWin?: Snippet<[FinishedGame]> } = $props();

  const t = $derived(TEXTS[lang]);
  setTexts(() => t);

  let level = $state<Level>('easy');
  // null means no game yet, so the menu shows. $state.raw: Svelte only watches for a new
  // game being put here; the game object already tracks its own changes inside.
  let game = $state.raw<MemoryGame | null>(null);
  let best = $state<BestScores>(loadBest());
  let newRecord = $state(false);

  function start() {
    game?.destroy();
    game = new MemoryGame(level);
    newRecord = false;
  }

  function backToMenu() {
    game?.destroy();
    game = null;
  }

  // The best score is saved right here, as a result of the click that wins the game.
  // No $effect is needed for that: an effect is for keeping something outside Svelte in sync.
  function flip(index: number) {
    if (!game) return;
    game.flip(index);
    if (game.won) {
      // `best` goes along, so a record from this visit still counts if saving failed.
      const result = saveBest(game.level, { moves: game.moves, seconds: game.seconds }, best);
      best = result.best;
      newRecord = result.isNew;
    }
  }

  // $effect runs after the page updates, and again whenever something it reads changes.
  // Here it starts a one-second timer while a game is being played. The function it
  // returns runs before the next run (or when the component goes away), stopping the timer.
  $effect(() => {
    const current = game;
    if (current?.status !== 'playing') return;
    const id = setInterval(() => current.tick(), 1000);
    return () => clearInterval(id);
  });

  // Clear a pending flip-back if the whole game is removed from the page.
  $effect(() => () => game?.destroy());
</script>

<!-- <svelte:window> listens to the whole browser window: Escape goes back to the menu. -->
<svelte:window
  onkeydown={(event) => {
    if (event.key === 'Escape' && game) backToMenu();
  }}
/>

<section class="memory-game" lang={lang}>
  <h1>{t.title}</h1>

  {#if game}
    <div class="toolbar">
      <Stats moves={game.moves} seconds={game.seconds} best={best[game.level]} />
      <div class="buttons">
        <button onclick={start}>{t.restart}</button>
        <button onclick={backToMenu}>{t.menu}</button>
      </div>
    </div>

    <div class="play-area">
      <!-- inert: while the win dialog is open, the cards behind it can't be clicked
           or reached with Tab, so the keyboard focus never hides under the dialog. -->
      <div inert={game.won}>
        <!-- {#key} rebuilds the board whenever `game` is a new game, so the cards
             deal in again instead of quietly changing in place. -->
        {#key game}
          <Board cards={game.cards} cols={LEVELS[game.level].cols} onflip={flip} />
        {/key}
      </div>

      {#if game.won}
        <!-- Everything between the tags becomes the modal's `children` snippet;
             {#snippet actions()} is passed as its `actions` snippet. -->
        <Modal title={t.won}>
          <p>{t.wonSummary(game.moves, game.seconds)}</p>
          {#if newRecord}
            <p class="record">{t.newRecord}</p>
          {/if}
          {@render afterWin?.({ level: game.level, moves: game.moves, seconds: game.seconds })}

          {#snippet actions()}
            <!-- {@attach} runs a function on the real element once it is on the page:
                 here it moves the keyboard focus to this button. -->
            <button class="primary" onclick={start} {@attach (node) => node.focus()}>
              {t.playAgain}
            </button>
            <button onclick={backToMenu}>{t.menu}</button>
          {/snippet}
        </Modal>
      {/if}
    </div>
  {:else}
    <p class="intro">{t.intro}</p>
    <Menu bind:level {best} onstart={start} />
  {/if}
</section>

<style>
  /* All colours live here as variables. Child components use them with var(--name),
     so changing the look of the whole game means changing only this list. */
  .memory-game {
    --radius: 12px;
    --text: #1f2328;
    --muted: #59636e;
    --surface: #ffffff;
    --border: #d1d9e0;
    --accent: #d93900;
    --accent-text: #ffffff;
    --focus: #0969da;
    --card-back: #ff3e00;
    --card-back-dot: rgb(255 255 255 / 0.18);
    --card-front: #ffffff;
    --matched: #dafbe1;
    --matched-border: #4ac26b;
    --success: #1a7f37;
    --backdrop: rgb(255 255 255 / 0.6);

    display: grid;
    gap: 1rem;
    width: 100%;
    max-width: 34rem;
    margin-inline: auto;
    color: var(--text);
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  }

  /* Dark colours for people whose device is set to dark mode. */
  @media (prefers-color-scheme: dark) {
    .memory-game {
      --text: #e6edf3;
      --muted: #9198a1;
      --surface: #151b23;
      --border: #3d444d;
      --focus: #4493f8;
      --card-back: #d93900;
      --card-front: #212830;
      --matched: #12361f;
      --matched-border: #2f9e5b;
      --success: #4ac26b;
      --backdrop: rgb(0 0 0 / 0.5);
    }
  }

  h1 {
    margin: 0;
    font-size: 1.5rem;
  }

  .intro {
    margin: 0;
    color: var(--muted);
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: end;
    justify-content: space-between;
  }

  .buttons {
    display: flex;
    gap: 0.5rem;
  }

  /* Lets the modal's backdrop cover exactly this area. */
  .play-area {
    position: relative;
  }

  .record {
    color: var(--success);
    font-weight: 600;
  }

  /* :global reaches past this component, so every button inside the game, in any
     component, shares one look. */
  .memory-game :global(button) {
    min-height: 2.75rem;
    padding: 0.5rem 1rem;
    border: 2px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .memory-game :global(button.primary) {
    border-color: var(--accent);
    background: var(--accent);
    color: var(--accent-text);
  }

  .memory-game :global(button:focus-visible) {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
  }

  /* The cards draw their own look; undo the shared button style for them. */
  .memory-game :global(button.card) {
    min-height: 0;
    padding: 0;
    border: 0;
    background: none;
  }
</style>
