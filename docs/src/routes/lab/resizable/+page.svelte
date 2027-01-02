<!--
	A fixture for the end-to-end tests, not a page of the docs: a split in each orientation, in a
	box with padding of its own.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Resizable from '@registry/ui/resizable';

	const splits = [
		{ orientation: 'horizontal', label: 'Side by side', box: 'h-48 w-[37.5rem]' },
		{ orientation: 'vertical', label: 'Stacked', box: 'h-96 w-80' }
	] as const;

	// What `onSizeChange` told, in order.
	let told = $state<Record<string, number[]>>({ horizontal: [], vertical: [] });
	// The tests wait for it: a press before hydration moves nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-col items-start gap-4 p-6" data-hydrated={hydrated || undefined}>
	<h1 class="sr-only">Splits in a padded box</h1>
	{#each splits as { orientation, label, box } (orientation)}
		<Resizable.Root
			{orientation}
			{label}
			min={0}
			class="border-line border p-4 {box}"
			onSizeChange={(size) => told[orientation].push(size)}
		>
			{#snippet start()}<p>First</p>{/snippet}
			{#snippet end()}<p>Second</p>{/snippet}
		</Resizable.Root>
		<p data-testid="told-{orientation}">{told[orientation].join(' ')}</p>
	{/each}
</main>
