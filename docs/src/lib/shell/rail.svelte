<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as ScrollEdge from '@registry/ui/scroll-edge';

	let {
		id,
		class: className = '',
		children
	}: { id?: string; class?: string; children: Snippet } = $props();

	// The ground of the docs frame, which is none of the kit's three surfaces.
	const wash = '[--scroll-edge-color:var(--pane)]';
</script>

<!-- A side rail, on the frame's own ground. Its links wash into it while there is more to scroll,
     with no blur: it is on every page, beside what scrolls. -->
<aside {id} class="rail-scrollbar bg-pane min-h-0 [--scroll-edge-size:2.5rem] {className}">
	<ScrollEdge.Root variant="fade" class={wash} />
	{@render children()}
	<ScrollEdge.Root variant="fade" side="bottom" class={wash} />
</aside>
