<!-- The form in the win dialog that puts a finished game on the scoreboard. -->
<script lang="ts">
	import { enhance, type SubmitFunction } from '$app/forms';
	import { MAX_PLAYER_LENGTH, type Score } from '#lib';
	import type { FinishedGame } from '#lib/game/game.svelte.js';

	let { game, player }: { game: FinishedGame; player: string } = $props();

	// Each win gets a fresh form, so this component keeps its own result
	// instead of using the page's `form` prop, which belongs to the last submit.
	let saved = $state<Score | null>(null);
	type Problem = { player: string; field?: string; message: string };
	let problem = $state<Problem | null>(null);
	let sending = $state(false);

	// Without enhance, the browser would post the form the normal way and load a
	// new page, and the finished game would be gone. With it, the form is sent in
	// the background and this function decides what to show.
	const submit: SubmitFunction<{ saved: Score }, Problem> = () => {
		sending = true;
		return async ({ result, update }) => {
			sending = false;
			if (result.type === 'success') {
				saved = result.data?.saved ?? null;
				problem = null;
				// Load the page data again, so the next win's form has the name
				// from the new cookie. reset: false leaves the fields alone.
				await update({ reset: false });
			} else if (result.type === 'failure') {
				problem = result.data ?? null;
			} else {
				await update(); // an error or a redirect: let SvelteKit handle it
			}
		};
	};
</script>

{#if saved}
	<p class="saved" role="status">
		Saved! <a href="/scores/{saved.board}">See the {saved.board} board</a>
	</p>
{:else}
	<form
		method="POST"
		action="?/submit"
		{@attach (form) => enhance(form, submit).destroy}
	>
		<input type="hidden" name="board" value={game.level} />
		<input type="hidden" name="moves" value={game.moves} />
		<input type="hidden" name="seconds" value={game.seconds} />

		<label for="player">Your name for the scoreboard</label>
		<div class="row">
			<input
				id="player"
				name="player"
				value={player}
				required
				maxlength={MAX_PLAYER_LENGTH}
				autocomplete="nickname"
				aria-invalid={problem?.field === 'player' ? 'true' : undefined}
				aria-describedby={problem ? 'submit-problem' : undefined}
			/>
			<button type="submit" disabled={sending}>{sending ? 'Saving...' : 'Save score'}</button>
		</div>
		{#if problem}
			<p id="submit-problem" class="problem" role="alert">{problem.message}</p>
		{/if}
	</form>
{/if}

<style>
	form {
		display: grid;
		gap: 0.35rem;
		margin: 1rem 0;
		text-align: left;
	}

	label {
		font-size: 0.9rem;
		font-weight: 600;
	}

	.row {
		display: flex;
		gap: 0.5rem;
	}

	input {
		flex: 1;
		min-width: 0;
		padding: 0.5rem;
		border: 1px solid var(--border);
		border-radius: 8px;
		font: inherit;
	}

	.problem {
		margin: 0;
		color: #b42318;
	}

	.saved {
		font-weight: 600;
	}
</style>
