<script lang="ts">
	import { onMount } from 'svelte';
	import { densityHeight } from '@registry/lib/density';
	import * as Combobox from '@registry/ui/combobox';

	type Patient = { id: string; name: string };

	const first = ['Ana', 'Lucía', 'Marta', 'Sofía', 'Valentina', 'Camila', 'Laura', 'Paula'];
	const last = ['Gómez', 'Pérez', 'Díaz', 'Romero', 'Ruiz', 'Vega', 'Luna', 'Castro', 'Rojas'];

	// Ten thousand patients, the same on every load: the record number makes each name unique.
	const patients: Patient[] = Array.from({ length: 10_000 }, (_, index) => {
		const id = `HC-${String(index + 1).padStart(5, '0')}`;
		const surname = (index * 7) % last.length;
		// The second surname is never the first one.
		const second = (surname + 1 + (index % (last.length - 1))) % last.length;
		const name = `${first[index % first.length]} ${last[surname]} ${last[second]}`;
		return { id, name: `${name} · ${id}` };
	});

	// A patient far down the list: reopened, the list scrolls back to her.
	let value = $state<string | number | null | (string | number)[]>('HC-07342');

	// The rows grow on a touch device: the virtualizer is told the height the page draws.
	let rowHeight = $state(24);
	onMount(() => (rowHeight = densityHeight('--row-height', 24)));
</script>

<!-- The root filters `items` itself; the list draws only the rows near its viewport. -->
<Combobox.Root
	class="w-72"
	aria-label="Patient"
	placeholder="Search a patient"
	items={patients}
	virtualizer={{ rowHeight }}
	bind:value
>
	{#snippet children(patient: Patient)}
		<Combobox.Item id={patient.id}>{patient.name}</Combobox.Item>
	{/snippet}
</Combobox.Root>
