<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * One specimen under its state. `focus` draws the ring on the buttons and the field boxes inside:
	 * only one control of a page can hold the focus, and the sheet shows it on every look.
	 */
	let { label, focus, children }: { label: string; focus?: 'ring' | 'line'; children: Snippet } =
		$props();
</script>

<div class="flex w-full min-w-0 flex-col items-start gap-1">
	<span class="text-caption text-ink-subtle">{label}</span>
	<div
		class={[
			'flex w-full min-w-0 flex-wrap items-center gap-2',
			focus === 'ring' && '[&_.field-box]:shadow-focus [&_[data-focus-sim]]:shadow-focus',
			focus === 'line' && '[&_.field-box]:border-primary [&_.field-box]:shadow-focus-line'
		]}
	>
		{@render children()}
	</div>
</div>
