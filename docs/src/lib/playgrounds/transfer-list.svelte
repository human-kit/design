<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'text', name: 'sourceLabel', default: 'Available' },
		{ type: 'text', name: 'targetLabel', default: 'Selected' },
		{ type: 'boolean', name: 'searchable', default: true },
		{ type: 'boolean', name: 'reorder', default: false }
	];
</script>

<script lang="ts">
	import * as TransferList from '@registry/ui/transfer-list';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const columns = [
		{ id: 'name', label: 'Patient name' },
		{ id: 'dob', label: 'Date of birth' },
		{ id: 'cycle', label: 'Cycle day' },
		{ id: 'doctor', label: 'Doctor' },
		{ id: 'clinic', label: 'Clinic' },
		{ id: 'insurer', label: 'Insurer' }
	];

	let shown = $state(['name', 'cycle']);

	function code(values: Values) {
		const list = columns.map((column) => `\t\t{ id: '${column.id}', label: '${column.label}' }`);
		// One prop a line: the tag is too long for one. A label may hold spaces, so each control is
		// printed alone rather than the joined string split.
		const attributes = controls
			.map((control) => props(values, [control]))
			.filter(Boolean)
			.map((prop) => `\n\t${prop.trim()}`)
			.join('');
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as TransferList from '$lib/components/ui/transfer-list';

	const columns = [
${list.join(',\n')}
	];

	let shown = $state(['name', 'cycle']);
</${'script'}>

<TransferList.Root
	aria-label="Table columns"
	items={columns}
	bind:value={shown}${attributes}
/>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<TransferList.Root
			class="max-w-lg"
			aria-label="Table columns"
			items={columns}
			bind:value={shown}
			sourceLabel={values.sourceLabel as string}
			targetLabel={values.targetLabel as string}
			searchable={values.searchable as boolean}
			reorder={values.reorder as boolean}
		/>
	{/snippet}
</Playground>
