<!-- eslint-disable svelte/no-navigation-without-resolve -- preview only, plain addresses -->
<script lang="ts">
	import { onMount } from 'svelte';
	import Screen from '$lib/demos/meter/screen.svelte';

	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-3 p-3 sm:max-w-2xl"
	data-hydrated={hydrated || undefined}
>
	<p class="text-small text-ink-muted flex justify-between">
		<a class="py-2 pe-3" href="/lab/new">← All</a>
		<a class="py-2 ps-3" href="/docs/components/meter">Docs</a>
	</p>
	<Screen />
</main>
