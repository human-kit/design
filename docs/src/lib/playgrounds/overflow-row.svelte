<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	// The width is not a prop: it is the box the row sits in, walked down a step at a time so the
	// items can be seen folding into the chip.
	const WIDTHS = ['120', '160', '200', '240', '288', '360', '440'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'width',
			options: WIDTHS,
			default: '288',
			labels: Object.fromEntries(WIDTHS.map((width) => [width, `${width}px`])),
			arrows: true
		},
		{
			type: 'choice',
			name: 'items',
			options: ['2', '4', '6', '8', '10'],
			default: '6',
			arrows: true
		},
		{ type: 'text', name: 'moreLabel', default: 'more' },
		// Off, the chip is the bare count of `plain`: no button, nothing to open.
		{ type: 'boolean', name: 'getLabel', default: true }
	];
</script>

<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import * as OverflowRow from '@registry/ui/overflow-row';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

	const TREATMENTS = [
		'IVF',
		'Frozen transfer',
		'Donor eggs',
		'PGT-A',
		'ICSI',
		'Second cycle',
		'Endometrial scratch',
		'Egg freezing',
		'Hysteroscopy',
		'Luteal support'
	];

	const tagsOf = (values: Values) => TREATMENTS.slice(0, Number(values.items));

	// Tailwind needs whole class names in the source to emit them: one per width of the panel.
	const WIDTH_CLASS: Record<string, string> = {
		'120': 'w-[120px]',
		'160': 'w-[160px]',
		'200': 'w-[200px]',
		'240': 'w-[240px]',
		'288': 'w-[288px]',
		'360': 'w-[360px]',
		'440': 'w-[440px]'
	};

	function code(values: Values) {
		const tags = tagsOf(values)
			.map((tag) => `'${tag}'`)
			.join(', ');
		const label = values.getLabel ? ' getLabel={(tag) => tag}' : '';
		const more = values.moreLabel !== 'more' ? ` moreLabel="${values.moreLabel}"` : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Badge from '$lib/components/ui/badge';
	import * as OverflowRow from '$lib/components/ui/overflow-row';

	const tags = [${tags}];
</${'script'}>

<div class="${WIDTH_CLASS[values.width as string]}">
	<OverflowRow.Root items={tags} getKey={(tag) => tag}${label}${more}>
		{#snippet children({ item })}
			<Badge.Root variant="outline" dot={false}>{item}</Badge.Root>
		{/snippet}
	</OverflowRow.Root>
</div>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- The dashed edge shows the box the row has to keep to. -->
		<div
			class="outline-line-strong rounded-sm outline outline-offset-4 transition-[width] duration-200 ease-out outline-dashed motion-reduce:transition-none"
			style:width="{values.width}px"
		>
			<OverflowRow.Root
				items={tagsOf(values)}
				getKey={(tag) => tag}
				getLabel={values.getLabel ? (tag) => tag : undefined}
				moreLabel={(values.moreLabel as string) || 'more'}
			>
				{#snippet children({ item })}
					<Badge.Root variant="outline" dot={false}>{item}</Badge.Root>
				{/snippet}
			</OverflowRow.Root>
		</div>
	{/snippet}
</Playground>
