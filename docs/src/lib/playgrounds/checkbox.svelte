<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'disabled'];

	const controls: Control[] = [
		{ type: 'text', name: 'label', default: 'Charge the visit' },
		{ type: 'boolean', name: 'checked', default: false },
		{ type: 'boolean', name: 'indeterminate', default: false },
		{ type: 'boolean', name: 'invalid', default: false, own: true },
		{ type: 'boolean', name: 'disabled', default: false },
		{ type: 'boolean', name: 'readonly', default: false }
	];
</script>

<script lang="ts">
	import * as Checkbox from '@registry/ui/checkbox';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	function code(values: Values) {
		const label = values.label ? ` label="${values.label}"` : ' aria-label="Charge"';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Checkbox from '$lib/components/ui/checkbox';
</${'script'}>

<Checkbox.Root${label}${props(values, controls, ['label'])} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- Bound both ways: a box ticked in the preview is ticked in the panel too. -->
		<Checkbox.Root
			label={(values.label as string) || undefined}
			aria-label={values.label ? undefined : 'Charge'}
			bind:checked={() => values.checked as boolean, (on) => (values.checked = on ?? false)}
			bind:indeterminate={
				() => values.indeterminate as boolean, (on) => (values.indeterminate = on ?? false)
			}
			invalid={values.invalid as boolean}
			disabled={values.disabled as boolean}
			readonly={values.readonly as boolean}
		/>
	{/snippet}
</Playground>
