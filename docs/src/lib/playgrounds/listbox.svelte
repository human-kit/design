<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'filled', 'ghost'],
			default: 'outline'
		},
		{ type: 'choice', name: 'selectionMode', options: ['single', 'multiple'], default: 'single' },
		{ type: 'boolean', name: 'typeahead', default: false },
		{ type: 'boolean', name: 'loop', default: false }
	];
</script>

<script lang="ts">
	import * as Listbox from '@registry/ui/listbox';
	import { type ListboxVariant } from '@registry/ui/listbox';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const clinics = ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'La Plata'];

	let selected = $state<(string | number)[]>(['Córdoba']);

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Listbox from '$lib/components/ui/listbox';

	const clinics = ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'La Plata'];
</${'script'}>

<Listbox.Root aria-label="Clinic"${props(values, controls)} defaultValue={['Córdoba']}>
	{#each clinics as clinic (clinic)}
		<Listbox.Item id={clinic}>{clinic}</Listbox.Item>
	{/each}
</Listbox.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		{@const single = values.selectionMode === 'single'}
		<!--
			The registry derives `selectionBehavior` from the mode only once, so it is passed here
			(the value it would pick) to follow a new mode without a remount. Its `value` is not
			bindable, so the rows chosen are kept through `onChange`: back to one row, the list keeps
			the first of them.
		-->
		<Listbox.Root
			aria-label="Clinic"
			class="w-48"
			variant={values.variant as ListboxVariant}
			selectionMode={single ? 'single' : 'multiple'}
			selectionBehavior={single ? 'replace' : 'toggle'}
			typeahead={values.typeahead as boolean}
			loop={values.loop as boolean}
			value={single ? selected.slice(0, 1) : selected}
			onChange={(next) => (selected = Array.from(next))}
		>
			{#each clinics as clinic (clinic)}
				<Listbox.Item id={clinic}>{clinic}</Listbox.Item>
			{/each}
		</Listbox.Root>
	{/snippet}
</Playground>
