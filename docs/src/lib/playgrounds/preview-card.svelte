<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'placement',
			options: ['bottom-start', 'bottom', 'top-start', 'top'],
			default: 'bottom-start'
		},
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as PreviewCard from '@registry/ui/preview-card';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as PreviewCard from '$lib/components/ui/preview-card';
</${'script'}>

<PreviewCard.Root${values.disabled ? ' disabled' : ''}>
	<PreviewCard.Trigger href="/doctors/lucia">Lucía Fernández</PreviewCard.Trigger>
	<PreviewCard.Content placement="${values.placement}">
		{#snippet children()}Gynaecologist, Rosario{/snippet}
	</PreviewCard.Content>
</PreviewCard.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<PreviewCard.Root disabled={values.disabled as boolean}>
			<PreviewCard.Trigger href="#lucia">Lucía Fernández</PreviewCard.Trigger>
			<PreviewCard.Content
				placement={values.placement as 'bottom-start' | 'bottom' | 'top-start' | 'top'}
			>
				{#snippet children()}Gynaecologist, Rosario{/snippet}
			</PreviewCard.Content>
		</PreviewCard.Root>
	{/snippet}
</Playground>
