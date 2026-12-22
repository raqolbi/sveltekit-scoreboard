<script lang="ts">
	import Game from '#lib/game/Game.svelte';
	import SubmitScore from './SubmitScore.svelte';
</script>

<Game>
	{#snippet afterWin(game)}
		<SubmitScore {game} />
	{/snippet}
</Game>
