<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getShown } from './shown';

	/** One component of the sheet: its name, which is its anchor, over its specimens. */
	let { id, title, children }: { id: string; title: string; children: Snippet } = $props();

	const shown = getShown();
</script>

{#if shown() === 'all' || shown() === id}
	<section {id} class="flex min-w-0 scroll-mt-16 flex-col gap-2">
		<h3 class="text-title text-ink font-medium">
			<a href="#{id}">{title}</a>
		</h3>
		<!-- The ground is the sheet's: canvas, card, grey or a floating panel. -->
		<div
			class="in-data-[ground=card]:bg-surface in-data-[ground=card]:shadow-card in-data-[ground=grey]:bg-surface-muted in-data-[ground=panel]:bg-overlay in-data-[ground=panel]:glass flex min-w-0 flex-col gap-5 rounded-[var(--panel-radius,0.75rem)] p-3 in-data-[ground=panel]:shadow-lg sm:p-4 [&>button]:self-start"
		>
			{@render children()}
		</div>
	</section>
{/if}
