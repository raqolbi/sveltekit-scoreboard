<script lang="ts">
	import ScoreTable from '#lib/components/ScoreTable.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const title = $derived(data.board === 'easy' ? 'Easy board' : 'Hard board');
</script>

<svelte:head>
	<title>{title} · Memory Match</title>
	<meta name="description" content="The best {data.board} scores in Memory Match." />
</svelte:head>

<h1>{title}</h1>

<p class="limits">
	Show:
	{#each data.limits as limit (limit)}
		<a href="?limit={limit}" aria-current={limit === data.limit ? 'true' : undefined}>{limit}</a>
	{/each}
</p>

<ScoreTable scores={data.scores} highlight={data.player} />

<p><a href="/scores/{data.board}.csv" download>Download as CSV</a></p>

<style>
	.limits {
		display: flex;
		gap: 0.75rem;
		color: var(--muted);
	}

	.limits a[aria-current] {
		color: var(--text);
		font-weight: 700;
		text-decoration: none;
	}
</style>
