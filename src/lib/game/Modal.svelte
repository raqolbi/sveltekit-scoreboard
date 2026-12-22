<!-- A box that appears over the board, like the "You won!" message.
     It does not know what it shows: the parent passes the content in as snippets. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { fade, scale } from 'svelte/transition';

  // A Snippet is a piece of markup passed in by the parent. `children` is whatever is
  // written between <Modal> and </Modal>; `actions` is an optional named one for buttons.
  let { title, children, actions }: { title: string; children: Snippet; actions?: Snippet } =
    $props();

  // Links the dialog to its heading for screen readers; random so two modals never share it.
  const titleId = `modal-title-${Math.random().toString(36).slice(2)}`;
</script>

<!-- transition: plays when the element appears and again when it goes away.
     Svelte does not follow the system's reduce-motion setting by itself, so the
     durations drop to 0 when prefersReducedMotion is on. -->
<div class="backdrop" transition:fade={{ duration: prefersReducedMotion.current ? 0 : 150 }}>
  <div
    class="modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
    transition:scale={{ start: 0.9, duration: prefersReducedMotion.current ? 0 : 200 }}
  >
    <h2 id={titleId}>{title}</h2>
    <!-- {@render} draws a snippet here. -->
    {@render children()}
    {#if actions}
      <div class="actions">{@render actions()}</div>
    {/if}
  </div>
</div>

<style>
  /* Covers only the board (its parent has position: relative), not the whole page. */
  .backdrop {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 1rem;
    background: var(--backdrop);
    border-radius: var(--radius);
  }

  .modal {
    width: min(100%, 20rem);
    padding: 1.5rem;
    background: var(--surface);
    border: 2px solid var(--border);
    border-radius: var(--radius);
    text-align: center;
    box-shadow: 0 10px 30px rgb(0 0 0 / 0.2);
  }

  h2 {
    margin: 0 0 0.5rem;
  }

  .actions {
    display: flex;
    gap: 0.5rem;
    justify-content: center;
    margin-top: 1rem;
  }
</style>
