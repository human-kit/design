<!--
	A fixture for the end-to-end tests, not a page of the docs: the lists with a chosen row, each
	fed its rows in the shapes the docs allow, so a test can count the rows they draw.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Combobox from '@registry/ui/combobox';

	const doctors = [
		{ id: 'ramirez', name: 'Dr. Ana Ramírez' },
		{ id: 'ortega', name: 'Dr. Luis Ortega' },
		{ id: 'castro', name: 'Dr. Marta Castro' },
		{ id: 'pena', name: 'Dr. Julián Peña' },
		{ id: 'rojas', name: 'Dr. Sofía Rojas' }
	];

	let staticValue = $state<string | number | null | (string | number)[]>('castro');
	let rowValue = $state<string | number | null | (string | number)[]>(null);
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-wrap gap-4 p-8" data-hydrated={hydrated || undefined}>
	<!-- Static rows, with `items` so the input names the value before the list opens. -->
	<Combobox.Root class="w-64" aria-label="Static doctor" items={doctors} bind:value={staticValue}>
		{#each doctors as doctor (doctor.id)}
			<Combobox.Item id={doctor.id}>{doctor.name}</Combobox.Item>
		{/each}
	</Combobox.Root>

	<!-- A snippet that draws one row, without a virtualizer. -->
	<Combobox.Root class="w-64" aria-label="Row doctor" items={doctors} bind:value={rowValue}>
		{#snippet children(doctor: (typeof doctors)[number])}
			<Combobox.Item id={doctor.id}>{doctor.name}</Combobox.Item>
		{/snippet}
	</Combobox.Root>
</main>
