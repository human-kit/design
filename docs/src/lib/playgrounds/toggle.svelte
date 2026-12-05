<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { controlSizes } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['ghost', 'outline'], default: 'ghost' },
		{
			type: 'choice',
			name: 'size',
			options: controlSizes,
			default: 'default'
		},
		{ type: 'text', name: 'label', default: 'Favourite' },
		{ type: 'boolean', name: 'selected', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Toggle from '@registry/ui/toggle';
	import { type ToggleSize, type ToggleVariant } from '@registry/ui/toggle';
	import Star from '@lucide/svelte/icons/star';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const isIcon = (values: Values) => String(values.size).startsWith('icon');

	function code(values: Values) {
		// An icon alone takes its name from `aria-label`; with text, the text names it.
		const name = isIcon(values) ? ` aria-label="${values.label}"` : '';
		const content = isIcon(values) ? '<Star />' : `<Star />${values.label}`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Toggle from '$lib/components/ui/toggle';
	import Star from '@lucide/svelte/icons/star';
</${'script'}>

<Toggle.Root${props(values, controls, ['label'])}${name}>${content}</Toggle.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- Bound both ways: a toggle pressed in the preview is on in the panel too. -->
		<Toggle.Root
			variant={values.variant as ToggleVariant}
			size={values.size as ToggleSize}
			bind:selected={() => values.selected as boolean, (on) => (values.selected = on ?? false)}
			disabled={values.disabled as boolean}
			aria-label={isIcon(values) ? (values.label as string) : undefined}
		>
			<Star />
			{#if !isIcon(values)}{values.label}{/if}
		</Toggle.Root>
	{/snippet}
</Playground>
