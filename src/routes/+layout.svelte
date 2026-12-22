<!-- The frame around every page: header, navigation and footer. -->
<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { navigating, page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const links = [
		{ href: '/', label: 'Home' },
		{ href: '/play', label: 'Play' },
		{ href: '/scores/easy', label: 'Easy board' },
		{ href: '/scores/hard', label: 'Hard board' },
		{ href: '/how-to-play', label: 'How to play' }
	];
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<header>
	<a class="brand" href="/">Memory Match</a>
	<nav aria-label="Main">
		{#each links as link (link.href)}
			<a href={link.href} aria-current={page.url.pathname === link.href ? 'page' : undefined}>
				{link.label}
			</a>
		{/each}
	</nav>
</header>

<!-- A thin bar while the next page is loading. -->
{#if navigating.to}
	<div class="loading" role="progressbar" aria-label="Loading"></div>
{/if}

<main>
	{@render children()}
</main>

<footer>
	<p>
		Built in the series <a href="https://raqolbi.my.id/notes/series/sveltekit/">SvelteKit from Scratch</a>.
	</p>
</footer>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.5rem;
		align-items: center;
		padding: 1rem clamp(1rem, 4vw, 2rem);
		border-bottom: 1px solid var(--border);
		background: var(--surface);
	}

	.brand {
		color: var(--text);
		font-weight: 700;
		text-decoration: none;
	}

	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}

	nav a {
		color: var(--muted);
		text-decoration: none;
	}

	nav a:hover,
	nav a[aria-current='page'] {
		color: var(--text);
		text-decoration: underline;
		text-decoration-color: var(--accent);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.3em;
	}

	.loading {
		position: fixed;
		top: 0;
		left: 0;
		height: 3px;
		width: 100%;
		background: var(--accent);
	}

	main {
		max-width: 46rem;
		margin: 0 auto;
		padding: clamp(1rem, 4vw, 2rem);
	}

	footer {
		padding: 1rem;
		color: var(--muted);
		font-size: 0.9rem;
		text-align: center;
	}
</style>
