<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const title = $derived(data.board === 'easy' ? 'Easy board' : 'Hard board');
</script>

<h1>{title}</h1>
<p>The best {data.board} scores will be listed here.</p>
