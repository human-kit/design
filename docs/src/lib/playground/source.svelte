<script lang="ts">
	import Code from '$lib/components/code.svelte';
	import CopyButton from '$lib/components/copy-button.svelte';

	let { id, code, hidden = false }: { id: string; code: string; hidden?: boolean } = $props();

	// Closed, the code is not coloured again on every change of a prop: the highlighter took most of
	// a press on a slow phone, and the frames of the preview's morph were dropped. It catches up as
	// it opens, before that frame is drawn. The copy button always takes the current code.
	// Never opened, it holds no code at all: the server sends no coloured HTML for a panel nobody
	// reads (240 KB on Table), and hydration colours nothing. The first open fills it before the
	// row grows from 0fr, so the panel opens on its full height, with no jump. If the highlighter
	// (fetched on a hover of the toggle) is not there yet, the text shows plain for a moment and
	// takes its colours in place: the same letters, thus the same height.
	// svelte-ignore state_referenced_locally
	let drawn = $state(hidden ? '' : code);
	$effect.pre(() => {
		if (!hidden) drawn = code;
	});
</script>

<!-- It opens on its own height: the grid row goes from 0fr to 1fr, so no height is measured or
     guessed. Closed, it is inert, thus out of the tab order and of the accessibility tree. -->
<div
	class="grid transition-[grid-template-rows,opacity] duration-260 ease-(--ease-out-quint) motion-reduce:transition-none {hidden
		? 'grid-rows-[0fr] opacity-0'
		: 'grid-rows-[1fr] opacity-100'}"
	inert={hidden}
>
	<div class="relative min-h-0 overflow-hidden">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre
			{id}
			class="bg-block text-ink focus-visible:shadow-focus-inset max-h-96 overflow-auto p-3 pe-11 font-mono text-[0.8125rem] leading-5 outline-hidden"
			role="region"
			aria-label="Code"
			tabindex="0">{#if drawn}<Code code={drawn} />{/if}</pre>
		<CopyButton text={code} class="absolute top-[11px] right-[11px]" />
	</div>
</div>
