<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { nav } from '$lib/nav';
	import Header from './header.svelte';
	import { Headings, setHeadings } from './headings.svelte';
	import Rail from './rail.svelte';
	import Sidebar from './sidebar.svelte';
	import Toc from './toc.svelte';

	let { children }: { children: Snippet } = $props();

	setHeadings(new Headings());

	// The ground of the docs frame, which is none of the kit's three surfaces.
	const wash = '[--scroll-edge-color:var(--pane)]';

	// The pane, not the window, scrolls, thus the router's own scroll handling never reaches it.
	// On each new URL it goes to the fragment if there is one, else back to the top.
	let pane = $state<HTMLElement | null>(null);
	$effect(() => {
		const { hash } = page.url;
		const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
		if (target) target.scrollIntoView();
		else pane?.scrollTo(0, 0);
	});
</script>

<svelte:head>
	<!-- The outline's rail comes after the pane in the markup, as the server lists the headings
	     while it renders the pane. Chrome paints a page while it is still parsing it: a slow load
	     showed the pane without its outline, the playgrounds without their docks and the rows not
	     yet measured, each settling a frame or more later. This holds the first paint until the
	     rail, and the inline scripts before it, have been parsed: the page appears whole. Browsers
	     without render-blocking ignore it and paint as before. -->
	<!-- Spread: svelte's link types don't know `blocking` yet. -->
	<link rel="expect" href="#outline-rail" {...{ blocking: 'render' }} />
</svelte:head>

<!--
	The frame: a shell fixed to the viewport, so the page itself never scrolls. The header, the two
	rails and the reading pane share one ground, with no card: the pane is set apart by its
	measure and its numbered sections, and it is the only thing that scrolls besides the rails.
	`overflow-clip`, not `hidden`: a hidden box is still a scroller, and an anchor would scroll it,
	header and all. The three columns run on under the header, to the window's top and bottom.

	Both rows cap at the same width and centre, so the header and the rails share one column.
	The pane keeps its measure and the rails take the slack: under the cap they give it back
	first, and only at their minimum does the pane narrow.
-->
<div
	class="bg-pane fixed inset-0 flex flex-col gap-(--docs-gap) overflow-clip px-3 py-(--docs-gap) [--docs-gap:0.5rem] [--docs-header:1.75rem] [--frame-max:1536px] [--pane-max:calc(52rem+6.5rem+3rem)] [--rail-top:calc(var(--docs-header)+2*var(--docs-gap))] sm:px-8"
>
	<Header docs />

	<div class="docs-columns mx-auto flex min-h-0 w-full max-w-(--frame-max) flex-1 gap-4">
		<!-- The two rails size alike: 240px wanted, they split what the pane leaves, and one alone
		     never takes more than 288px. -->
		<Rail class="hidden min-w-56 flex-1 basis-60 md:block md:max-w-72">
			<Sidebar {nav} remember />
		</Rail>

		<!-- Like the rails, from the window's top to its bottom, under the header. Isolated, so no
		     `z-index` of a demo rises over it. -->
		<main
			id="main"
			class="bg-pane isolate -mt-(--rail-top) -mb-(--docs-gap) min-h-0 min-w-0 shrink grow-0 basis-(--pane-max) overflow-hidden print:m-0"
		>
			<!-- The pane paints its own ground, the same as the frame's: a scroller with no opaque
			     background is not composited at 1x (the browser keeps its subpixel text), and every
			     frame of a scroll then rasters all it shows again. -->
			<div
				bind:this={pane}
				id="main-scroll"
				class="pane-scrollbar bg-pane h-full overflow-y-auto [--scroll-edge-clear-bottom:var(--docs-gap)] [--scroll-edge-clear-top:var(--rail-top)]"
			>
				<!-- A fade and not a blur: on a column this wide, over demos, the blur halves the
				     frames drawn without a GPU. -->
				<ScrollEdge.Root variant="fade" class={wash} />
				<!-- Isolated, so what a demo draws with a `z-index` blurs under the header with the rest. -->
				<div class="isolate px-4 py-6 sm:px-6 sm:py-9 lg:ps-26 lg:pe-12">
					{@render children()}
				</div>
				<ScrollEdge.Root variant="fade" side="bottom" class={wash} />
			</div>
		</main>

		<Rail id="outline-rail" class="hidden min-w-56 flex-1 basis-60 xl:block xl:max-w-72">
			<Toc />
		</Rail>
	</div>
</div>
