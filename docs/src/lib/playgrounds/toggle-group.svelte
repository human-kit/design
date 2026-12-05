<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { labelSizes } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['single'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['ghost', 'outline', 'segment'],
			default: 'ghost'
		},
		{ type: 'choice', name: 'selectionMode', options: ['single', 'multiple'], default: 'single' },
		{ type: 'choice', name: 'size', options: labelSizes, default: 'default' },
		{
			type: 'choice',
			name: 'orientation',
			options: ['horizontal', 'vertical'],
			default: 'horizontal'
		},
		{ type: 'boolean', name: 'disallowEmptySelection', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import type { ToggleGroupVariant } from '@registry/ui/toggle-group/toggle-group.svelte';
	import type { ToggleSize } from '@registry/ui/toggle';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const items = [
		{ value: 'all', label: 'All' },
		{ value: 'mine', label: 'Mine' },
		{ value: 'unread', label: 'Unread' }
	];

	function code(values: Values) {
		const rows = items
			.map((item) => `\t<ToggleGroup.Item value="${item.value}">${item.label}</ToggleGroup.Item>`)
			.join('\n');
		// `selectionMode` is printed even at its default: it says how the group reads.
		const mode = values.selectionMode === 'single' ? ' selectionMode="single"' : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as ToggleGroup from '$lib/components/ui/toggle-group';
</${'script'}>

<ToggleGroup.Root${mode}${props(values, controls)} defaultValue={['all']} aria-label="Show">
${rows}
</ToggleGroup.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<ToggleGroup.Root
			aria-label="Show"
			defaultValue={['all']}
			variant={values.variant as ToggleGroupVariant}
			selectionMode={values.selectionMode as 'single' | 'multiple'}
			size={values.size as ToggleSize}
			orientation={values.orientation as 'horizontal' | 'vertical'}
			disallowEmptySelection={values.disallowEmptySelection as boolean}
			disabled={values.disabled as boolean}
		>
			{#each items as item (item.value)}
				<ToggleGroup.Item value={item.value}>{item.label}</ToggleGroup.Item>
			{/each}
		</ToggleGroup.Root>
	{/snippet}
</Playground>
