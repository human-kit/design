// The code the page shows, also read by its server load, which colours it.
export const force = `<!-- src/app.html: the whole app, compact even on a tablet -->
<html lang="en" data-density="compact">

<!-- or one part of a page: a kiosk panel, touch even under a mouse -->
<section data-density="touch">…</section>`;

export const viewport = `<meta
	name="viewport"
	content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"
/>`;

export const step = `/* After the import of human-kit-theme.css: every list row 44px on touch. */
@media (pointer: coarse) {
	:root:not([data-density='compact']) {
		--row-height: 2.75rem;
	}
}

[data-density='touch'] {
	--row-height: 2.75rem;
}`;

export const own = `<script lang="ts">
	import { density } from '$lib/density';
</script>

<!-- A row of the kit's list scale: 24px, 13px text, 14px icons; 36, 14 and 15 on touch -->
<div class="flex items-center {density.row} {density.text.row} {density.icons.sm} {density.rowPx} {density.rowGap}">…</div>

<!-- Anything that is not a height, on touch only -->
<p class="text-small touch:text-body">…</p>

<!-- A 16px control with a 44px target on touch; it has to be positioned -->
<button class="hit-area relative size-4">…</button>

<!-- A fill under the pointer, never stuck after a tap -->
<div class="hovered:bg-hover">…</div>`;

export const virtual = `<script lang="ts">
	import { onMount } from 'svelte';
	import { densityHeight } from '$lib/density';

	// 24 on the server and under a mouse, 36 on a touch device.
	let rowHeight = $state(24);
	onMount(() => (rowHeight = densityHeight('--row-height', 24)));
</script>

<Select.Content items={donors} virtualizer={{ rowHeight }}>…</Select.Content>`;

export const keyboard = `<script lang="ts">
	import { trackVisualViewport, viewportFit } from '$lib/visual-viewport';

	let { open = false } = $props();

	// While open, the visible height is written on <html>.
	$effect(() => {
		if (open) return trackVisualViewport();
	});
</script>

{#if open}
	<div class="fixed inset-0 grid place-items-center">
		<!-- Centred above the keyboard, never taller than what it leaves -->
		<div class="flex flex-col overflow-hidden {viewportFit.centred}">…</div>
	</div>
{/if}`;

export const adaptive = `<!-- Written once: a popover under a mouse, an action sheet on a phone -->
<Menu.Content>…</Menu.Content>

<!-- A popover on every screen -->
<Menu.Content presentation="popover">…</Menu.Content>

<!-- A confirmation stays centred on a phone -->
<Dialog.Content role="alertdialog">…</Dialog.Content>`;
