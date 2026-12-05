<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'size', options: ['sm', 'default'], default: 'default' },
		// Indeterminate is not a prop of its own: it is the value `null`, an end not yet known.
		{
			type: 'choice',
			name: 'value',
			options: ['0', '30', '62', '100', 'null'],
			default: '62',
			labels: { null: 'Indeterminate' }
		},
		{ type: 'text', name: 'label', default: 'Exporting records' },
		{ type: 'boolean', name: 'showValue', default: true }
	];
</script>

<script lang="ts">
	import * as Progress from '@registry/ui/progress';
	import { type ProgressSize } from '@registry/ui/progress';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

	function code(values: Values) {
		const name = values.label ? ` label="${values.label}"` : ' aria-label="Exporting records"';
		const size = values.size !== 'default' ? ` size="${values.size}"` : '';
		const showValue = values.showValue ? '' : ' showValue={false}';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Progress from '$lib/components/ui/progress';
</${'script'}>

<Progress.Root${name} value={${values.value}}${size}${showValue} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<div class="w-72">
			<Progress.Root
				label={(values.label as string) || undefined}
				aria-label={values.label ? undefined : 'Exporting records'}
				value={values.value === 'null' ? null : Number(values.value)}
				size={values.size as ProgressSize}
				showValue={values.showValue as boolean}
			/>
		</div>
	{/snippet}
</Playground>
