<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: fieldVariants,
			default: 'filled'
		},
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{
			type: 'choice',
			name: 'selectionMode',
			options: ['single', 'multiple'],
			default: 'single'
		},
		{
			type: 'choice',
			name: 'presentation',
			options: ['auto', 'popover', 'sheet', 'dialog'],
			default: 'auto'
		},
		{ type: 'text', name: 'placeholder', default: 'Search a doctor' },
		{ type: 'boolean', name: 'invalid', default: false },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';
	import type { ComboboxSize, ComboboxVariant } from '@registry/ui/combobox';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const doctors = [
		{ id: 'fernandez', name: 'Dr. Lucía Fernández' },
		{ id: 'sosa', name: 'Dr. Martín Sosa' },
		{ id: 'pereyra', name: 'Dr. Carla Pereyra' },
		{ id: 'quiroga', name: 'Dr. Diego Quiroga' },
		{ id: 'ledesma', name: 'Dr. Julieta Ledesma' }
	];

	function code(values: Values) {
		const rows = doctors
			.map((doctor) => `\n\t\t{ id: '${doctor.id}', name: '${doctor.name}' }`)
			.join(',');
		// The placeholder is always written: the panel's default is not the component's.
		const placeholder = values.placeholder ? `\n\tplaceholder="${values.placeholder}"` : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Combobox from '$lib/components/ui/combobox';

	const doctors = [${rows}
	];

	let value = $state<string | number | null | (string | number)[]>(null);
</${'script'}>

<Combobox.Root
	aria-label="Doctor"
	bind:value
	items={doctors}${placeholder}${props(values, controls, ['placeholder']).replaceAll(' ', '\n\t')}
>
	{#each doctors as doctor (doctor.id)}
		<Combobox.Item id={doctor.id}>{doctor.name}</Combobox.Item>
	{/each}
</Combobox.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		{#key values.selectionMode}
			<Combobox.Root
				class="w-64"
				aria-label="Doctor"
				items={doctors}
				selectionMode={values.selectionMode as 'single' | 'multiple'}
				variant={values.variant as ComboboxVariant}
				size={values.size as ComboboxSize}
				presentation={values.presentation as 'auto' | 'popover' | 'sheet' | 'dialog'}
				placeholder={(values.placeholder as string) || undefined}
				invalid={values.invalid as boolean}
				readonly={values.readonly as boolean}
				disabled={values.disabled as boolean}
			>
				{#each doctors as doctor (doctor.id)}
					<Combobox.Item id={doctor.id}>{doctor.name}</Combobox.Item>
				{/each}
			</Combobox.Root>
		{/key}
	{/snippet}
</Playground>
