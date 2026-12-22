<script lang="ts">
	import Game from '#lib/game/Game.svelte';
	import SubmitScore from './SubmitScore.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Play · Memory Match</title>
</svelte:head>

<Game>
	{#snippet afterWin(game)}
		<SubmitScore {game} player={data.player} />
	{/snippet}
</Game>
