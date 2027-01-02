<script lang="ts">
	import type { Lang } from '$lib/highlight';
	import Code from './code.svelte';
	import CodeFrame from './code-frame.svelte';

	let { code, label = 'Code', lang }: { code: string; label?: string; lang?: Lang } = $props();
</script>

<CodeFrame
	copy={code.trim()}
	class="doc-block bg-block overflow-hidden rounded-[var(--panel-radius,0.75rem)]"
>
	<!-- A long line scrolls sideways. The block is in the tab order, thus a keyboard user can
	     scroll it too (WCAG 2.1.1), and the region role gives that tab stop a name. The text sits
	     as the CLI block's command does: as far from the bottom edge as from the left. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre
		class="text-ink focus-visible:shadow-focus-inset overflow-x-auto px-2.5 pt-1.5 pb-2.5 font-mono text-[0.8125rem] leading-5 outline-hidden"
		role="region"
		aria-label={label}
		tabindex="0"><Code code={code.trim()} {lang} /></pre>
</CodeFrame>
