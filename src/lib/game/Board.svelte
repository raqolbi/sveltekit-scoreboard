<!-- The grid of cards. -->
<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';
  import { scale } from 'svelte/transition';
  import CardView from './Card.svelte';
  import type { Card } from './deck';
  import { getTexts } from './i18n';

  let { cards, cols, onflip }: { cards: Card[]; cols: number; onflip: (index: number) => void } =
    $props();

  const t = getTexts();
</script>

<!-- style:--cols hands the number of columns to the CSS below (and to Card.svelte). -->
<div class="board" style:--cols={cols}>
  <ul aria-label={t().board}>
    <!-- {#each} repeats the <li> once per card. `(card.id)` is the key: it tells Svelte
         which card is which, so it updates the right one instead of rebuilding them all.
         in:scale makes each card grow in, a little after the one before it (the delay).
         |global lets it play when the whole board first appears, not only on later changes.
         prefersReducedMotion: no movement for people who turn animations off in their system. -->
    {#each cards as card, index (card.id)}
      <li
        in:scale|global={{
          start: 0.6,
          duration: prefersReducedMotion.current ? 0 : 250,
          delay: prefersReducedMotion.current ? 0 : index * 20,
        }}
      >
        <CardView {card} {index} {onflip} />
      </li>
    {/each}
  </ul>
</div>

<style>
  /* Makes the board a "container", so the cards can size their emoji from its width. */
  .board {
    container-type: inline-size;
    width: 100%;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(var(--cols), 1fr);
    gap: clamp(4px, 1.6cqi, 10px);
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
