<!-- Moves, time and best score above the board. It only displays what it is given. -->
<script lang="ts">
  import type { Score } from './best-scores';
  import { formatTime } from './format';
  import { getTexts } from './i18n';

  let { moves, seconds, best }: { moves: number; seconds: number; best?: Score } = $props();

  const t = getTexts();
</script>

<!-- <dl> is a list of names (dt) and values (dd), which is what these numbers are. -->
<dl class="stats">
  <div>
    <dt>{t().moves}</dt>
    <dd>{moves}</dd>
  </div>
  <div>
    <dt>{t().time}</dt>
    <dd>{formatTime(seconds)}</dd>
  </div>
  <div>
    <dt>{t().best}</dt>
    <dd>{best ? `${best.moves} · ${formatTime(best.seconds)}` : t().noBest}</dd>
  </div>
</dl>

<style>
  .stats {
    display: flex;
    gap: 1.25rem;
    margin: 0;
  }

  dt {
    font-size: 0.75rem;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  dd {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 600;
    /* Every digit gets the same width, so the timer does not wobble as it counts. */
    font-variant-numeric: tabular-nums;
  }
</style>
