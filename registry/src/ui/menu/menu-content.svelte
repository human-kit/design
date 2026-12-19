<script lang="ts">
	import { Menu as MenuPrimitive, getMenuContext } from '@human-kit/ui/menu';
	import type { ComponentProps } from 'svelte';
	import { floatingPanel } from '@registry/lib/floating';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { cn } from '@registry/lib/utils';

	type Props = ComponentProps<typeof MenuPrimitive.Content> & {
		/**
		 * No padding on the panel, for content that brings its own, such as an Autocomplete: its
		 * search row and its list are inset already, and the panel's 4px would double the edge.
		 */
		flush?: boolean;
	};

	let { class: className, offset = 4, flush = false, children, ...restProps }: Props = $props();

	// While open, a search in the menu keeps it clear of a phone's keyboard (`floatingPanel`).
	const menu = getMenuContext();
	$effect(() => {
		if (menu?.isOpen) return trackVisualViewport();
	});
</script>

<!--
	The panel of a select: the same surface, shadow and entrance. It grows from the edge that
	faces the trigger, read from the side it opened on (the primitive gives the side only). The
	durations are set as `animation-duration`: a `duration-*` utility also sets the transition's,
	and the panel then slid each time its position was corrected.
	Past 320px a long row is cut with an ellipsis rather than stretching the panel: the cap is
	kept against the positioning's inline size by `floatingPanel`.
	`flush` drops the padding for content with its own inset, such as an Autocomplete.
-->
<MenuPrimitive.Content
	{offset}
	class={cn(
		'bg-overlay glass text-body text-ink z-50 flex min-w-48 flex-col gap-0.5 overflow-hidden rounded-[var(--panel-radius,0.75rem)] p-[var(--panel-pad,0.25rem)] shadow-lg outline-hidden [--panel-max-width:20rem]',
		'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[120ms]',
		'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms]',
		'data-[placement=bottom]:origin-top data-[placement=left]:origin-right data-[placement=right]:origin-left data-[placement=top]:origin-bottom',
		floatingPanel,
		flush && 'p-0',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</MenuPrimitive.Content>
