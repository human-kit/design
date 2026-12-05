<script lang="ts" module>
	import { badgeTones } from '@registry/ui/badge';
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'variants'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['default', 'outline', 'text'],
			default: 'default'
		},
		{ type: 'choice', name: 'tone', options: badgeTones, default: 'blue' },
		{ type: 'choice', name: 'size', options: ['sm', 'default', 'lg'], default: 'default' },
		{ type: 'text', name: 'label', default: 'To approve' },
		{ type: 'boolean', name: 'dot', default: true }
	];
</script>

<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import { type BadgeSize, type BadgeTone, type BadgeVariant } from '@registry/ui/badge';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Badge from '$lib/components/ui/badge';
</${'script'}>

<Badge.Root${props(values, controls, ['label'])}>${values.label}</Badge.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Badge.Root
			variant={values.variant as BadgeVariant}
			tone={values.tone as BadgeTone}
			size={values.size as BadgeSize}
			dot={values.dot as boolean}
		>
			{values.label}
		</Badge.Root>
	{/snippet}
</Playground>
