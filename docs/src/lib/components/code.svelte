<script lang="ts">
	import { page } from '$app/state';
	import { codeKey } from '$lib/code-key';
	import type { Lang } from '$lib/highlight';
	import { highlighter, loadHighlighter } from '$lib/lazy-highlight.svelte';

	/**
	 * The text of a `<code>`, coloured. A block the page shows at first comes coloured from the
	 * page's server load (`highlighted`, see `$lib/server/highlight`), thus it is drawn the same on
	 * the server and on hydration with no highlighter in the browser. Any other code, one that
	 * changes or opens later, shows as plain text while the highlighter loads: the same letters in
	 * the same font, so nothing moves when the colours arrive.
	 */
	let { code, lang }: { code: string; lang?: Lang } = $props();

	const served = $derived(
		(page.data.highlighted as Record<string, string> | undefined)?.[codeKey(code, lang)]
	);
	const html = $derived(served ?? highlighter.current?.highlight(code, lang));

	$effect(() => {
		if (served === undefined) loadHighlighter();
	});
</script>

{#if html === undefined}
	<code class="shiki-code">{code}</code>
{:else}
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- the highlighter's own output, from our own code strings -->
	<code class="shiki-code">{@html html}</code>
{/if}
