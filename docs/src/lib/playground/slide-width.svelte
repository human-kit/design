<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * A box that slides to the width of what is in it, rather than jump. The content is laid out
	 * at its own width at once; the box follows it, and what comes after the box moves with it.
	 */
	let { children }: { children: Snippet } = $props();

	// The content's own width, fractions kept: `offsetWidth` rounds, and the box set to it after
	// hydration was up to half a pixel off the server's paint, moving the dock and clipping its text.
	let box = $state<DOMRectReadOnly | null>(null);
	const width = $derived(box?.width ?? null);
</script>

<span
	class="flex shrink-0 overflow-clip transition-[width] duration-200 ease-(--ease-out-strong) [overflow-clip-margin:4px] motion-reduce:transition-none"
	style:width={width === null ? undefined : `${width}px`}
>
	<span bind:contentRect={box} class="flex w-max shrink-0">
		{@render children()}
	</span>
</span>
