<script lang="ts">
	import ScoreTable from '#lib/components/ScoreTable.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Memory Match</title>
	<meta name="description" content="Play Memory Match and see the best scores of every player." />
</svelte:head>

<h1>Memory Match</h1>
<p>Flip the cards, find every pair, and get your name on the board.</p>
<p><a class="button" href="/play">Play now</a></p>

<section>
	<h2>Easy board</h2>
	<ScoreTable scores={data.easy} highlight={data.player} />
	<p><a href="/scores/easy">All easy scores</a></p>
</section>

<section>
	<h2>Hard board</h2>
	{#await data.hard}
		<p class="muted">Loading scores...</p>
	{:then scores}
		<ScoreTable {scores} highlight={data.player} />
		<p><a href="/scores/hard">All hard scores</a></p>
	{:catch}
		<p class="muted">The hard board could not be loaded. Try again in a moment.</p>
	{/await}
</section>

<style>
	section {
		margin-top: 2rem;
	}

	.muted {
		color: var(--muted);
	}

	.button {
		display: inline-block;
		padding: 0.6rem 1.2rem;
		border-radius: 8px;
		background: #c43400; /* the same in light and dark, so white text stays readable */
		color: #fff;
		font-weight: 600;
		text-decoration: none;
	}
</style>
