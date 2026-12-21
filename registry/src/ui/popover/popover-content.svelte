<script lang="ts">
	import { Popover as PopoverPrimitive, getPopoverContext } from '@human-kit/ui/popover';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import type { ComponentProps } from 'svelte';
	import { floatingPanel } from '@registry/lib/floating';
	import { useLabels } from '@registry/lib/labels';
	import { presentationLatch, sheetFrame, type Presentation } from '@registry/lib/presentation';
	import * as Drawer from '@registry/ui/drawer';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { cn } from '@registry/lib/utils';
	import { setPopoverLabels } from './context';

	type Props = ComponentProps<typeof PopoverPrimitive.Content> & {
		/**
		 * No padding and no gap on the panel, for content that brings its own, such as an
		 * Autocomplete or a list.
		 */
		flush?: boolean;
		/**
		 * How the panel shows. `auto`, on a phone, is a sheet from the bottom of the screen that
		 * holds the same content, and a swipe down closes it; elsewhere a popover against the
		 * trigger. `popover` and `sheet` force one.
		 */
		presentation?: Presentation;
		/**
		 * The CSS class names of the sheet. `class` is the popover's: a width set for the popover
		 * (`w-80`) would squeeze the sheet, which spans the screen.
		 */
		sheetClass?: string;
	};

	let {
		class: className,
		offset = 4,
		flush = false,
		placement = 'bottom-start',
		presentation = 'auto',
		sheetClass,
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

	// Popover or sheet, decided as the panel opens and kept while it closes.
	const latch = presentationLatch('popover');
	const form = $derived(latch(popover?.isOpen ?? false, presentation));
	const text = useLabels();

	// A panel is a dialog, and a dialog needs a name: its title gives it one unless it has its own.
	const labelledby = $derived(
		ariaLabelledby ?? (ariaLabel === undefined && labels.hasTitle ? labels.titleId : undefined)
	);
	const describedby = $derived(
		ariaDescribedby ?? (labels.hasDescription ? labels.descriptionId : undefined)
	);
</script>

{#if form === 'sheet' && popover}
	<!--
		The sheet: the kit's drawer, opened and closed with the popover, and the popover in it in
		place (`positioning={false}`), so it holds the same content in every sheet's frame, with the
		drag that closes it. The drawer is the dialog: it holds the name, the focus and the curtain,
		and the panel in it is a plain box (`role="none"`). A press on the curtain, a swipe down and
		Escape close the popover. Its close button is for a screen reader and the keyboard only: a
		finger has the swipe and the curtain, and a cross in the corner would sit on the content.
	-->
	<DrawerPrimitive.Root
		side="bottom"
		open={popover.isOpen}
		controlledOpen
		triggerRef={popover.triggerRef}
		onOpenChange={(open) => {
			if (!open) popover.close('imperative-action');
		}}
	>
		<Drawer.Content
			side="bottom"
			size="sm"
			showCloseButton={false}
			data-presentation="sheet"
			aria-label={ariaLabel}
			aria-labelledby={labelledby}
			aria-describedby={describedby}
			class={sheetClass}
		>
			<PopoverPrimitive.Content
				positioning={false}
				role="none"
				aria-modal={undefined}
				class={cn('flex min-h-0 flex-col outline-hidden', sheetFrame.stay)}
			>
				<!-- A popover has no header apart from its content: a finger drags the sheet by
			     any of it, a mouse selects text. A scrolled body scrolls first. -->
				<Drawer.Body
					data-hk-swipe-ignore="mouse"
					class={cn('pt-3', flush && 'gap-0 px-0 pt-0 pb-0')}
				>
					{@render children?.()}
				</Drawer.Body>
			</PopoverPrimitive.Content>
			<DrawerPrimitive.Close class="sr-only">{text.close}</DrawerPrimitive.Close>
		</Drawer.Content>
	</DrawerPrimitive.Root>
{:else}
	<!--
	The panel of a menu or a select, with room for what it holds: 12px around, 288px wide. It
	grows from the edge that faces the trigger, read from the side it opened on. The durations are
	set as `animation-duration`: a `duration-*` utility also sets the transition's, and the panel
	then slid each time its position was corrected.
-->
	<PopoverPrimitive.Content
		{offset}
		data-presentation="popover"
		{placement}
		aria-label={ariaLabel}
		aria-labelledby={labelledby}
		aria-describedby={describedby}
		class={cn(
			'bg-overlay text-body text-ink z-50 flex w-72 flex-col gap-3 rounded-[var(--panel-radius,0.75rem)] p-[var(--overlay-px,0.75rem)] shadow-lg outline-hidden [--panel-max-width:calc(100vw-1rem)]',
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
{/if}
