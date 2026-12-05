<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'placement',
			options: ['top', 'bottom', 'left', 'right'],
			default: 'top'
		},
		{ type: 'text', name: 'text', default: 'Print prescription' },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import Printer from '@lucide/svelte/icons/printer';
	import * as Button from '@registry/ui/button';
	import * as Tooltip from '@registry/ui/tooltip';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let print = $state<HTMLButtonElement | null>(null);

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Button from '$lib/components/ui/button';
	import * as Tooltip from '$lib/components/ui/tooltip';
	import Printer from '@lucide/svelte/icons/printer';

	let print = $state<HTMLButtonElement | null>(null);
</${'script'}>

<Button.Root variant="outline" size="icon" aria-label="Print" bind:element={print}><Printer /></Button.Root>
<Tooltip.Root anchor={print} text="${values.text}"${props(values, controls, ['text'])} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Button.Root variant="outline" size="icon" aria-label="Print" bind:element={print}>
			<Printer />
		</Button.Root>
		<Tooltip.Root
			anchor={print}
			text={values.text as string}
			placement={values.placement as 'top' | 'bottom' | 'left' | 'right'}
			disabled={values.disabled as boolean}
		/>
	{/snippet}
</Playground>
