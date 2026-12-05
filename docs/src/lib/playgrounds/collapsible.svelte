<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'variants'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['ghost', 'outline', 'filled'], default: 'ghost' },
		{ type: 'text', name: 'label', default: 'Previous cycles' },
		{ type: 'boolean', name: 'open', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Collapsible from '@registry/ui/collapsible';
	import { type CollapsibleVariant } from '@registry/ui/collapsible';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const TEXT =
		'Two stimulation cycles in 2025, one transfer. The second cycle was cancelled on day 6 for a low response.';

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Collapsible from '$lib/components/ui/collapsible';
</${'script'}>

<Collapsible.Root${props(values, controls, ['label'])}>
	<Collapsible.Trigger>${values.label}</Collapsible.Trigger>
	<Collapsible.Panel>
		${TEXT}
	</Collapsible.Panel>
</Collapsible.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- Bound both ways: a panel opened in the preview is open in the toolbar too. -->
		<Collapsible.Root
			class="w-80"
			variant={values.variant as CollapsibleVariant}
			bind:open={() => values.open as boolean, (open) => (values.open = open ?? false)}
			disabled={values.disabled as boolean}
		>
			<Collapsible.Trigger>{values.label}</Collapsible.Trigger>
			<Collapsible.Panel>{TEXT}</Collapsible.Panel>
		</Collapsible.Root>
	{/snippet}
</Playground>
