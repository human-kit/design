<!-- eslint-disable svelte/no-navigation-without-resolve -- preview only, plain addresses -->
<script lang="ts">
	import { onMount } from 'svelte';
	import Screen from '$lib/demos/toolbar/screen.svelte';

	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
		// The panels are portaled to <body>: the glass flag goes on <html>.
		document.documentElement.dataset.material = 'glass';
		return () => delete document.documentElement.dataset.material;
	});
</script>

<main
	data-material="glass"
	class="text-body text-ink mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-3 p-3 pb-32"
	data-hydrated={hydrated || undefined}
>
	<p class="text-small text-ink-muted flex justify-between">
		<a class="py-2 pe-3" href="/lab/new">← All</a>
		<a class="py-2 ps-3" href="/docs/components/toolbar">Docs</a>
	</p>
	<Screen page />
</main>
