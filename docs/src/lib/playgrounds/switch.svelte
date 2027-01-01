<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'sizes'];

	const controls: Control[] = [
		{ type: 'choice', name: 'size', options: ['sm', 'default', 'lg'], default: 'default' },
		{ type: 'text', name: 'label', default: 'Email reminders' },
		{ type: 'boolean', name: 'checked', default: false },
		{ type: 'boolean', name: 'invalid', default: false, own: true },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Switch from '@registry/ui/switch';
	import { type SwitchSize } from '@registry/ui/switch';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	function code(values: Values) {
		const label = values.label ? ` label="${values.label}"` : ' aria-label="Email reminders"';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Switch from '$lib/components/ui/switch';
</${'script'}>

<Switch.Root${label}${props(values, controls, ['label'])} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- Bound both ways: a switch flipped in the preview is flipped in the panel too. -->
		<Switch.Root
			size={values.size as SwitchSize}
			label={(values.label as string) || undefined}
			aria-label={values.label ? undefined : 'Email reminders'}
			bind:checked={() => values.checked as boolean, (on) => (values.checked = on ?? false)}
			invalid={values.invalid as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
		/>
	{/snippet}
</Playground>
