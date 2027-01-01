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
     under the header and blur away there. The room inside keeps its first link where the columns
     start. `--above` and `--below` are how far each edge reaches, and what a focused link keeps
     clear of. The blur costs the reading pane nothing: the two never overlap. -->
<aside
	{id}
	class="rail-scrollbar bg-pane -mt-(--rail-top) -mb-(--docs-gap) min-h-0 scroll-pt-(--above) scroll-pb-(--below) [--above:calc(var(--rail-top)+2.5rem)] [--below:calc(var(--docs-gap)+2.5rem)] {className}"
>
	<ScrollEdge.Root size="var(--above)" class={wash} />
	<div class="pt-(--rail-top) pb-(--docs-gap)">
		{@render children()}
	</div>
	<ScrollEdge.Root side="bottom" size="var(--below)" class={wash} />
</aside>
