<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['ghost', 'outline', 'filled'], default: 'ghost' },
		{
			type: 'choice',
			name: 'orientation',
			options: ['horizontal', 'vertical'],
			default: 'horizontal'
		},
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Toolbar from '@registry/ui/toolbar';
	import { type ToolbarVariant } from '@registry/ui/toolbar';
	import * as Button from '@registry/ui/button';
	import Undo from '@lucide/svelte/icons/undo-2';
	import Redo from '@lucide/svelte/icons/redo-2';
	import Printer from '@lucide/svelte/icons/printer';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Toolbar from '$lib/components/ui/toolbar';
	import * as Button from '$lib/components/ui/button';
	import Undo from '@lucide/svelte/icons/undo-2';
	import Redo from '@lucide/svelte/icons/redo-2';
	import Printer from '@lucide/svelte/icons/printer';
</${'script'}>

<Toolbar.Root aria-label="Report"${props(values, controls)}>
	<Button.Root variant="ghost" size="icon" aria-label="Undo"><Undo /></Button.Root>
	<Button.Root variant="ghost" size="icon" aria-label="Redo"><Redo /></Button.Root>
	<Toolbar.Separator />
	<Button.Root variant="ghost" size="icon" aria-label="Print"><Printer /></Button.Root>
</Toolbar.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Toolbar.Root
			aria-label="Report"
			variant={values.variant as ToolbarVariant}
			orientation={values.orientation as 'horizontal' | 'vertical'}
			disabled={values.disabled as boolean}
		>
			<Button.Root variant="ghost" size="icon" aria-label="Undo"><Undo /></Button.Root>
			<Button.Root variant="ghost" size="icon" aria-label="Redo"><Redo /></Button.Root>
			<Toolbar.Separator />
			<Button.Root variant="ghost" size="icon" aria-label="Print"><Printer /></Button.Root>
		</Toolbar.Root>
	{/snippet}
</Playground>
