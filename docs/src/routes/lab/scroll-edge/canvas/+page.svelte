<!--
	A fixture for the end-to-end tests of `show="always"`: edges over a picture that does not
	scroll, as over a canvas. Static, so the server's HTML is all of it.
-->
<script lang="ts">
	import * as ScrollEdge from '@registry/ui/scroll-edge';
</script>

<svelte:head>
	<title>Scroll Edge over a canvas</title>
</svelte:head>

<div
	class="bg-canvas relative h-96 overflow-hidden bg-[repeating-linear-gradient(90deg,var(--ink)_0_6px,transparent_6px_14px)]"
>
	<ScrollEdge.Root show="always" class="px-4 py-3">
		<p class="text-emphasis text-ink font-semibold">Plano de Córdoba</p>
	</ScrollEdge.Root>
	<div class="absolute inset-x-0 bottom-0">
		<ScrollEdge.Root show="always" side="bottom" />
	</div>
</div>
