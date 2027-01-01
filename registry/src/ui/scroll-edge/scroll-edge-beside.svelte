<script lang="ts">
	import Root from './scroll-edge.svelte';
	import type { ScrollEdgeWash } from './scroll-edge-variants';
	import type { Under } from '@registry/lib/scroll-under';

	/**
	 * The two edges over a scroller that stands beside them, not around them: a drawer's or a
	 * dialog's, pulled under its title and its foot (`lib/scroll-under`). Put them after the
	 * scroller, in the box it is pulled out to.
	 */
	let { under, wash = 'overlay' }: { under: Under; wash?: ScrollEdgeWash } = $props();
</script>

{#each ['top', 'bottom'] as const as side (side)}
	{#if under[side] !== null}
		<Root
			{side}
			{wash}
			more={side === 'top' ? under.above : under.below}
			data-beside=""
			class="absolute inset-x-0"
			style="--scroll-edge-clear-{side}: {under[side]}px"
		/>
	{/if}
{/each}
