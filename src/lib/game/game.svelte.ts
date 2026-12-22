// The rules of the game, with no buttons or styles. The `.svelte.ts` ending lets this
// plain TypeScript file use runes like $state, so the screen updates when the game changes.

import { createDeck, LEVELS, type Card, type Level } from './deck';

/** How long two different cards stay face up before turning back, in ms. */
export const MISMATCH_DELAY = 800;

export type Status = 'ready' | 'playing' | 'won';

/** A won game, as the win dialog hands it to the page around the game. */
export type FinishedGame = { level: Level; moves: number; seconds: number };

export class MemoryGame {
  readonly level: Level;

  // $state fields: when one changes, every part of the page that shows it updates.
  // `cards` is an array of objects, and Svelte also notices changes deep inside it,
  // like `card.flipped = true`.
  cards = $state<Card[]>([]);
  moves = $state(0);
  seconds = $state(0);
  /** True while two different cards are face up, so a third click is ignored. */
  locked = $state(false);

  // $derived fields are worked out from other state and kept up to date by Svelte.
  // Nobody sets `won` by hand, so it can never disagree with the cards.
  won = $derived(this.cards.length > 0 && this.cards.every((card) => card.matched));
  // Under way from the first card on, even while a wrong pair is face down again.
  status: Status = $derived(
    this.won ? 'won' : this.moves > 0 || this.cards.some((card) => card.flipped) ? 'playing' : 'ready',
  );

  // Fields starting with # are private: only code inside this class can use them.
  // They are not $state because nothing on screen shows them.
  #selected: Card[] = [];
  #timeout: ReturnType<typeof setTimeout> | undefined;

  constructor(level: Level, random: () => number = Math.random) {
    this.level = level;
    this.cards = createDeck(LEVELS[level].pairs, random);
  }

  /** What happens when the player clicks the card at `index`. */
  flip(index: number) {
    const card = this.cards[index];
    // Clicks that should do nothing: waiting for a wrong pair to turn back,
    // a card that is already face up, or one that is already matched.
    if (!card || this.locked || card.flipped || card.matched) return;

    card.flipped = true;
    this.#selected.push(card);
    if (this.#selected.length < 2) return;

    // Two cards are face up: that is one move.
    const [first, second] = this.#selected;
    this.#selected = [];
    this.moves += 1;

    if (first.emoji === second.emoji) {
      first.matched = true;
      second.matched = true;
      return;
    }

    // Not a pair: leave them visible for a moment so the player can remember them.
    this.locked = true;
    this.#timeout = setTimeout(() => {
      first.flipped = false;
      second.flipped = false;
      this.locked = false;
    }, MISMATCH_DELAY);
  }

  /** Called once a second by the timer in App.svelte. */
  tick() {
    if (this.status === 'playing') this.seconds += 1;
  }

  /** Stops the pending flip-back so nothing runs after the game is thrown away. */
  destroy() {
    clearTimeout(this.#timeout);
  }
}
