<script lang="ts">
	/* eslint-disable svelte/no-navigation-without-resolve -- preview only, plain addresses */
	import { onMount } from 'svelte';
	import Screen from '$lib/demos/message-list/screen.svelte';

	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-3 p-3"
	data-hydrated={hydrated || undefined}
>
	<p class="text-small text-ink-muted flex justify-between">
		<a class="py-2 pe-3" href="/lab/new">← All</a>
		<a class="py-2 ps-3" href="/docs/components/message-list">Docs</a>
	</p>
	<div class="[&>div]:h-[calc(100dvh-5rem)]"><Screen older /></div>
</main>
