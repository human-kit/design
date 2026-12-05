<script lang="ts">
	import type { Component } from 'svelte';
	import CodeToggle from '$lib/playground/code-toggle.svelte';
	import Source from '$lib/playground/source.svelte';
	import { deferOffscreen } from '$lib/shell/defer-offscreen';

	let { component: DemoComponent, source }: { component: Component; source: string } = $props();

	let expanded = $state(false);
	const id = $props.id();

	// The demo keeps the tallest height it has had: a message that goes away (an error once a box
	// is ticked) leaves its room empty, and nothing above it jumps. It only grows.
	let frame = $state<HTMLElement | null>(null);
	let tallest = $state(0);
	$effect(() => {
		if (!frame) return;
		const measure = () => {
			const top = frame!.getBoundingClientRect().top;
			let height = 0;
			// A wrapper drawn as `display: contents` has no box: its children stand for it.
			const reach = (element: Element) => {
				if (getComputedStyle(element).display === 'contents') {
					for (const child of element.children) reach(child);
				} else height = Math.max(height, element.getBoundingClientRect().bottom - top);
			};
			for (const child of frame!.children) reach(child);
			if (height > tallest) tallest = Math.ceil(height);
		};
		const resize = new ResizeObserver(measure);
		const watch = () => {
			resize.disconnect();
			for (const child of frame!.children) resize.observe(child);
			measure();
		};
		const mutation = new MutationObserver(watch);
		mutation.observe(frame, { childList: true });
		watch();
		return () => {
			resize.disconnect();
			mutation.disconnect();
		};
	});
</script>

<!-- The demo, its copy and code buttons in its top right corner, and the code opening under it.
     Skipped by the browser while it is far from view: a page of many demos scrolls light. -->
<div class="doc-block overflow-hidden rounded-xl" use:deferOffscreen>
	<div
		class="bg-block relative flex min-h-48 items-center justify-center p-4 pt-12 text-[0.8125rem] leading-normal sm:p-8 sm:pt-12"
	>
		<CodeToggle bind:expanded controls={id} source={source.trim()} />
		<!-- Laid out as the stage lays it, but from the top: room it keeps stays under the demo. -->
		<div
			bind:this={frame}
			class="flex w-full items-start justify-center"
			style:min-height={tallest ? `${tallest}px` : undefined}
		>
			<DemoComponent />
		</div>
	</div>
	<Source {id} code={source.trim()} hidden={!expanded} />
</div>
