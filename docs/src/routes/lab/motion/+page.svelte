<!-- A fixture for the end-to-end tests, not a page of the docs: the motion helpers on bare boxes. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { makeRoom, springOf, springTo, travellingPill } from '@registry/lib/motion';

	let box = $state<HTMLElement>();
	let rows = $state(['Martina', 'Julieta', 'Camila']);
	let chosen = $state('Day');
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
		// The tests read the run of the box.
		Object.assign(window, { run: () => springOf(box!)?.read() });
	});

	const go = (to: number) =>
		springTo(box!, { to, style: (x) => ({ translate: `${x}px 0` }), spring: 'soft' });
</script>

<main class="flex flex-col items-start gap-6 p-6" data-hydrated={hydrated || undefined}>
	<div class="flex gap-2">
		<button type="button" onclick={() => go(240)}>Right</button>
		<button type="button" onclick={() => go(0)}>Left</button>
		<button type="button" onclick={() => (rows = rows.slice(1))}>Remove</button>
	</div>
	<div
		bind:this={box}
		class="bg-primary size-10 rounded-lg"
		style="translate: 0px 0"
		data-box
	></div>
	<ul class="flex flex-col gap-2" {@attach makeRoom()}>
		{#each rows as row (row)}<li class="h-8">{row}</li>{/each}
	</ul>
	<div class="bg-surface-sunken relative flex rounded-lg p-0.5">
		<span
			class="bg-surface-raised absolute top-0.5 left-0 rounded-md"
			data-pill
			{@attach travellingPill()}
		></span>
		{#each ['Day', 'Week', 'Month'] as view (view)}
			<button
				type="button"
				class="relative px-3 py-1"
				aria-pressed={chosen === view}
				onclick={() => (chosen = view)}>{view}</button
			>
		{/each}
	</div>
</main>
