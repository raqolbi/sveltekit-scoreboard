<!-- A table of scores, best first. Used on the home page and the board pages. -->
<script lang="ts">
	import { formatTime, type Score } from '#lib';

	let { scores }: { scores: Score[] } = $props();
</script>

{#if scores.length === 0}
	<p class="empty">No scores yet. Be the first!</p>
{:else}
	<table>
		<thead>
			<tr>
				<th class="num">#</th>
				<th>Player</th>
				<th class="num">Moves</th>
				<th class="num">Time</th>
			</tr>
		</thead>
		<tbody>
			{#each scores as score, i (score.id)}
				<tr>
					<td class="num">{i + 1}</td>
					<td>{score.player}</td>
					<td class="num">{score.moves}</td>
					<td class="num">{formatTime(score.seconds)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
{/if}

<style>
	.empty {
		color: var(--muted);
	}
</style>
