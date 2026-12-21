<script lang="ts" module>
	import type { Control, Values } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'boolean', name: 'active', default: true, own: true },
		// Not a prop: one fixed text, or `Shimmer.Status` walking through its labels.
		{
			type: 'choice',
			name: 'words',
			options: ['text', 'status'],
			default: 'text',
			labels: { text: 'Text', status: 'Cycling labels' }
		},
		{ type: 'boolean', name: 'elapsed', default: false },
		{
			type: 'choice',
			name: 'indicator',
			options: ['none', 'dot', 'spinner'],
			default: 'none',
			labels: { none: 'None' }
		},
		{ type: 'choice', name: 'size', options: ['sm', 'default', 'lg'], default: 'default' }
	];

	const LABELS = ['Searching', 'Reading', 'Writing'];
</script>

<script lang="ts">
	import * as Shimmer from '@registry/ui/shimmer';
	import { type ShimmerIndicatorVariant, type ShimmerSize } from '@registry/ui/shimmer';
	import Playground from '$lib/playground/playground.svelte';

	function code(values: Values) {
		const active = values.active ? '' : ' active={false}';
		const size = values.size !== 'default' ? ` size="${values.size}"` : '';
		const indicator =
			values.indicator === 'none'
				? ''
				: values.indicator === 'dot'
					? '\n\t<Shimmer.Indicator />'
					: '\n\t<Shimmer.Indicator variant="spinner" />';
		const words =
			values.words === 'status'
				? `\n\t<Shimmer.Status labels={['${LABELS.join("', '")}']} />`
				: values.active
					? '\n\t<Shimmer.Text>Thinking</Shimmer.Text>'
					: '\n\t<Shimmer.Text>Thought for</Shimmer.Text>';
		const elapsed = values.elapsed ? '\n\t<Shimmer.Elapsed />' : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Shimmer from '$lib/components/ui/shimmer';
</${'script'}>

<Shimmer.Root${active}${size}>${indicator}${words}${elapsed}
</Shimmer.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Shimmer.Root active={values.active as boolean} size={values.size as ShimmerSize}>
			{#if values.indicator !== 'none'}
				<Shimmer.Indicator variant={values.indicator as ShimmerIndicatorVariant} />
			{/if}
			{#if values.words === 'status'}
				<Shimmer.Status labels={LABELS} />
			{:else}
				<Shimmer.Text>{values.active ? 'Thinking' : 'Thought for'}</Shimmer.Text>
			{/if}
			{#if values.elapsed}
				<Shimmer.Elapsed />
			{/if}
		</Shimmer.Root>
	{/snippet}
</Playground>
