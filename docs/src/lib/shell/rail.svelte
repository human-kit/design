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

<!-- A side rail, on the frame's own ground, from the window's top to its bottom: its links pass
     under the header and blur away there. What it is told to keep clear is the header and the
     frame's gap, and the edges do the rest. The blur costs the reading pane nothing: the two never
     overlap. -->
<aside
	{id}
	class="rail-scrollbar bg-pane -mt-(--rail-top) -mb-(--docs-gap) min-h-0 [--scroll-edge-clear-bottom:var(--docs-gap)] [--scroll-edge-clear-top:var(--rail-top)] print:m-0 {className}"
>
	<ScrollEdge.Root class={wash} />
	{@render children()}
	<ScrollEdge.Root side="bottom" class={wash} />
</aside>
