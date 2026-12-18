<script lang="ts">
	import { Popover as PopoverPrimitive, getPopoverContext } from '@human-kit/ui/popover';
	import type { ComponentProps } from 'svelte';
	import { floatingPanel } from '@registry/lib/floating';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { cn } from '@registry/lib/utils';
	import { setPopoverLabels } from './context';

	type Props = ComponentProps<typeof PopoverPrimitive.Content> & {
		/**
		 * No padding and no gap on the panel, for content that brings its own, such as an
		 * Autocomplete or a list.
		 */
		flush?: boolean;
	};

	let {
		class: className,
		offset = 4,
		flush = false,
		placement = 'bottom-start',
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledby,
		'aria-describedby': ariaDescribedby,
		children,
		...restProps
	}: Props = $props();

	const uid = $props.id();
	const labels = $state({
		titleId: `${uid}-title`,
		descriptionId: `${uid}-description`,
		hasTitle: false,
		hasDescription: false
	});
	setPopoverLabels(labels);

	// While open, a field in the panel keeps it clear of a phone's keyboard (`floatingPanel`).
	const popover = getPopoverContext();
	$effect(() => {
		if (popover?.isOpen) return trackVisualViewport();
	});

	// A panel is a dialog, and a dialog needs a name: its title gives it one unless it has its own.
	const labelledby = $derived(
		ariaLabelledby ?? (ariaLabel === undefined && labels.hasTitle ? labels.titleId : undefined)
	);
	const describedby = $derived(
		ariaDescribedby ?? (labels.hasDescription ? labels.descriptionId : undefined)
	);
</script>

<!--
	The panel of a menu or a select, with room for what it holds: 12px around, 288px wide. It
	grows from the edge that faces the trigger, read from the side it opened on. The durations are
	set as `animation-duration`: a `duration-*` utility also sets the transition's, and the panel
	then slid each time its position was corrected.
-->
<PopoverPrimitive.Content
	{offset}
	{placement}
	aria-label={ariaLabel}
	aria-labelledby={labelledby}
	aria-describedby={describedby}
	class={cn(
		'bg-overlay glass text-body text-ink z-50 flex w-72 flex-col gap-3 rounded-[var(--panel-radius,0.75rem)] p-[var(--overlay-px,0.75rem)] shadow-lg outline-hidden [--panel-max-width:calc(100vw-1rem)]',
		'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[100ms]',
		'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms]',
		'data-[placement=bottom]:origin-top data-[placement=left]:origin-right data-[placement=right]:origin-left data-[placement=top]:origin-bottom',
		floatingPanel,
		flush && 'gap-0 p-0',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</PopoverPrimitive.Content>
