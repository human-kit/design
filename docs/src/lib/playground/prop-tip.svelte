<script lang="ts">
	import * as Tooltip from '@registry/ui/tooltip';
	import type { Snippet } from 'svelte';

	/**
	 * Names the prop a control of the playground sets, on hover and on focus: the dock shows only
	 * the value ("Default"), so this says which prop it is ("variant").
	 */
	let { name, children }: { name: string; children: Snippet } = $props();

	let wrapper = $state<HTMLElement | null>(null);
	// The select's trigger draws its own button and gives no handle to it: it is found inside.
	const anchor = $derived(wrapper?.querySelector<HTMLElement>('button') ?? null);
</script>

<span class="contents" bind:this={wrapper}>{@render children()}</span>
<Tooltip.Root text={name} {anchor} />
