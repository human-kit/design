<!--
	A fixture for the end-to-end tests, not a page of the docs: the lists with a chosen row, each
	fed its rows in the shapes the docs allow, so a test can count the rows they draw.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Autocomplete from '@registry/ui/autocomplete';
	import * as Combobox from '@registry/ui/combobox';
	import * as Popover from '@registry/ui/popover';
	import TransferListBasic from '$lib/demos/transfer-list/basic.svelte';

	const doctors = [
		{ id: 'ramirez', name: 'Dr. Ana Ramírez' },
		{ id: 'ortega', name: 'Dr. Luis Ortega' },
		{ id: 'castro', name: 'Dr. Marta Castro' },
		{ id: 'pena', name: 'Dr. Julián Peña' },
		{ id: 'rojas', name: 'Dr. Sofía Rojas' }
	];

	const tests = ['Blood count', 'Blood glucose', 'Cholesterol', 'Ferritin', 'Vitamin D'];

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

	<!-- A list with a search at its head, in each container it sits in: a card, a popover with its
	     own padding, a flush popover. The gap from the search to the first row is the list's own. -->
	{#snippet tests_list(name: string)}
		<Autocomplete.Root>
			<Autocomplete.Input aria-label={name} placeholder="Search tests…" />
			<Autocomplete.List aria-label={`${name} results`}>
				{#each tests as test (test)}
					<Autocomplete.Item id={test}>{test}</Autocomplete.Item>
				{/each}
				<Autocomplete.Empty>No tests match</Autocomplete.Empty>
			</Autocomplete.List>
		</Autocomplete.Root>
	{/snippet}

	<div
		class="bg-surface w-60 rounded-[var(--panel-radius,0.75rem)] shadow-sm"
		data-testid="card-autocomplete"
	>
		{@render tests_list('Card search')}
	</div>

	<Popover.Root>
		<Popover.Trigger>Padded popover</Popover.Trigger>
		<Popover.Content aria-label="Padded popover">
			{@render tests_list('Padded search')}
		</Popover.Content>
	</Popover.Root>

	<Popover.Root>
		<Popover.Trigger>Flush popover</Popover.Trigger>
		<Popover.Content flush aria-label="Flush popover" class="w-60">
			{@render tests_list('Flush search')}
		</Popover.Content>
	</Popover.Root>

	<div class="w-full" data-testid="transfer-list">
		<TransferListBasic />
	</div>
</main>
