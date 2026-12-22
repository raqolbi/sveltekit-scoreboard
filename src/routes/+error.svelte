<!-- Shown when a page can't be drawn: a wrong address, or the API is down. -->
<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} · Memory Match</title>
</svelte:head>

<h1>{page.status === 404 ? 'Page not found' : 'Something went wrong'}</h1>
<p>{page.error?.message}</p>
{#if page.error?.requestId}
	<p class="id">Request ID: <code>{page.error.requestId}</code></p>
{/if}
<p><a href="/">Back to the home page</a></p>

<style>
	.id {
		color: var(--muted);
		font-size: 0.9rem;
	}
</style>
