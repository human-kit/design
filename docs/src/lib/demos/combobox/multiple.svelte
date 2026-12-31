<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';

	const studies = [
		{ id: 'hemograma', name: 'Blood count' },
		{ id: 'glucemia', name: 'Blood glucose' },
		{ id: 'ferritina', name: 'Ferritin' },
		{ id: 'hepatograma', name: 'Liver panel' },
		{ id: 'tsh', name: 'Thyroid panel' },
		{ id: 'vitamina-d', name: 'Vitamin D' }
	];

	let value = $state<string | number | null | (string | number)[]>(['hemograma', 'tsh']);
</script>

<Combobox.Root
	class="w-80 max-w-full"
	aria-label="Studies"
	placeholder="Add a study"
	selectionMode="multiple"
	items={studies}
	bind:value
>
	{#each studies as study (study.id)}
		<Combobox.Item id={study.id}>{study.name}</Combobox.Item>
	{/each}
</Combobox.Root>
