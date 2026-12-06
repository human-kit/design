<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * One of the four notes of the page: its number, a title, a few lines, and beside them the
	 * figure that shows it. Every note is set on the same columns, five for the words and seven for
	 * the figure, and every figure is a sheet as the plate is: rows ruled off by hairlines.
	 */
	let {
		number,
		title,
		text,
		children
	}: { number: string; title: Snippet; text: Snippet; children: Snippet } = $props();
</script>

<section class="border-line grid gap-x-8 gap-y-8 border-t py-14 sm:py-20 lg:grid-cols-12">
	<div class="lg:col-span-5">
		<p class="text-caption text-ink-subtle font-mono tracking-[0.15em] uppercase">{number}</p>
		<h2
			class="font-display mt-4 text-[2rem] leading-[1.1] tracking-[-0.01em] text-balance sm:text-[2.5rem]"
		>
			{@render title()}
		</h2>
		<div
			class="text-ink-muted mt-4 flex max-w-[23rem] flex-col gap-3 text-[0.9375rem] leading-[1.65] text-pretty"
		>
			{@render text()}
		</div>
	</div>
	<div
		class="bg-surface divide-line min-w-0 divide-y self-start overflow-hidden rounded-xl shadow-sm lg:col-span-7"
	>
		{@render children()}
	</div>
</section>
