<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'count', options: ['5', '12', '24', '120'], default: '24' },
		{ type: 'choice', name: 'siblings', options: ['0', '1', '2'], default: '1' }
	];
</script>

<script lang="ts">
	import * as Pagination from '@registry/ui/pagination';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

	let page = $state(4);

	function code(values: Values) {
		const siblings = values.siblings !== '1' ? ` siblings={${values.siblings}}` : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Pagination from '$lib/components/ui/pagination';

	let page = $state(4);
</${'script'}>

<Pagination.Root bind:page count={${values.count}}${siblings} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		{@const count = Number(values.count)}
		<!-- A shorter list keeps the page in range, as a real list would after a new filter. -->
		<Pagination.Root
			bind:page={() => Math.min(page, count), (next) => (page = next)}
			{count}
			siblings={Number(values.siblings)}
		/>
	{/snippet}
</Playground>
