<script lang="ts">
	import { onMount } from 'svelte';
	import { densityHeight } from '@registry/lib/density';
	import * as Select from '@registry/ui/select';

	type Donor = { id: string; label: string };

	const bloodTypes = ['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−'];
	const cities = ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'Mar del Plata', 'Tucumán'];

	// Three thousand donors, the same on every load: the code makes each row unique.
	const donors: Donor[] = Array.from({ length: 3_000 }, (_, index) => {
		const id = `D-${String(index + 1).padStart(4, '0')}`;
		const blood = bloodTypes[(index * 5) % bloodTypes.length];
		const city = cities[(index * 7) % cities.length];
		return { id, label: `${id} · ${blood} · ${city}` };
	});

	// Far down the list: it opens on this row, centred.
	let value = $state<string | number | null>('D-2417');

	// The rows grow on a touch device: the virtualizer is told the height the page draws.
	let rowHeight = $state(24);
	onMount(() => (rowHeight = densityHeight('--row-height', 24)));
</script>

<Select.Root bind:value name="donor" items={donors} class="w-72">
	<Select.Label>Donor</Select.Label>
	<Select.Trigger />
	<Select.Content items={donors} virtualizer={{ rowHeight }}>
		{#snippet children(donor: Donor)}
			<Select.Item id={donor.id}>{donor.label}</Select.Item>
		{/snippet}
	</Select.Content>
</Select.Root>
