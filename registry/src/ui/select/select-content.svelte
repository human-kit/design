<script lang="ts" generics="T extends object = object">
	import {
		Select as SelectPrimitive,
		useSelectContext,
		type SelectKey
	} from '@human-kit/ui/select';
	import { untrack, type ComponentProps, type Snippet } from 'svelte';
	import { overlayMotion, type Backdrop } from '@registry/lib/overlay-motion';
	import { cn } from '@registry/lib/utils';
	import { isPhone, presentationLatch, type PickerPresentation } from '@registry/lib/presentation';
	import { useLabels } from '@registry/lib/labels';
	import * as PickerPanel from '@registry/ui/picker-panel';
	import { setSelectSheetContext } from './select-sheet-context';
	import { markFits } from '@registry/lib/mark-fits';

	type ListProps = ComponentProps<typeof SelectPrimitive.List<T>>;

	type Props = Omit<ComponentProps<typeof SelectPrimitive.Popover>, 'children'> & {
		/** The CSS class names of the list inside the popover. */
		listClass?: string;
		/**
		 * The options, for a list made from an array: `children` then draws one of them. Give the
		 * same array to the root, so the trigger knows the text of a value that is not rendered.
		 */
		items?: Iterable<T>;
		/**
		 * Draws only the rows near the viewport, for a list of thousands. It needs `items`, and every
		 * row one height: `rowHeight`, 24px for `Select.Item`.
		 */
		virtualizer?: ListProps['virtualizer'];
		/** Reads the key of an item, when it is not its `id` or its `value`. */
		getItemKey?: ListProps['getItemKey'];
		/** Reads the text of an item for the typeahead, when it is not its `textValue`, `label` or `name`. */
		getItemText?: ListProps['getItemText'];
		/**
		 * How the options show. `auto`, on a phone, is a sheet from the bottom of the screen, where a
		 * popover would cover the next field of the form; elsewhere a popover under the field, which
		 * keeps the field and its options in one glance. `popover`, `sheet` and `dialog` force one.
		 * The sheet has a bar with the title and a button that closes it; the dialog is a panel in the
		 * middle of the screen, over a dimmed page. In both, rows are as tall as a field for a finger.
		 */
		presentation?: PickerPresentation;
		/**
		 * @deprecated Use `presentation`: `always` is `presentation="sheet"`, and `touch` is the
		 * default, `auto`, now on a phone only.
		 */
		sheet?: 'touch' | 'always';
		/**
		 * The title of the sheet and of the dialog. The default is the field's name: the text of
		 * `Select.Label`, of
		 * what the root's `aria-labelledby` points at, or its `aria-label`.
		 */
		sheetTitle?: string;
		/**
		 * The CSS class names of the sheet. `class` is the popover's: a width set for the popover
		 * (`w-56`) would squeeze the sheet, which spans the screen.
		 */
		sheetClass?: string;
		/** The CSS class names of the dialog, as its width. */
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		/**
		 * The words of the button that closes the sheet, or a dialog of several values. A
		 * `Select.SheetBar` replaces the sheet's.
		 */
		doneLabel?: string;
		/**
		 * The options, or with `items`, a snippet that draws one. Among the options, a
		 * `Select.SheetBar` replaces the sheet's bar and a `Select.SheetFooter` adds a footer under
		 * the list; they are the sheet's, and a popover or a dialog draws none.
		 */
		children?: Snippet | Snippet<[T]>;
	};

	let {
		class: className,
		listClass,
		offset = 4,
		items,
		virtualizer,
		getItemKey,
		getItemText,
		presentation,
		sheet,
		sheetTitle,
		sheetClass,
		dialogClass,
		backdrop,
		doneLabel,
		children,
		...restProps
	}: Props = $props();

	const ctx = useSelectContext('Select.Content');
	const labels = useLabels();

	// Popover, sheet or dialog, decided as the list opens, where the device is known, and kept while
	// it closes, so a sheet slides away instead of turning into a popover on its way out. The old
	// `sheet` prop still says it when `presentation` does not.
	const latch = presentationLatch<'popover' | 'dialog'>('popover');
	const asked = $derived(presentation ?? (sheet === 'always' ? 'sheet' : 'auto'));
	const mode = $derived(latch(ctx.isOpen, asked));
	// A phone's `auto` is the sheet, fetched before the finger asks.
	$effect(() => {
		PickerPanel.preload(asked === 'auto' ? (isPhone() ? 'sheet' : 'popover') : asked);
	});

	const multiple = $derived(ctx.selectionMode === 'multiple');

	// Tab closes a select, as a native one. With several values in a dialog it goes to `Done`.
	function toDone(event: KeyboardEvent & { currentTarget: HTMLElement }) {
		if (event.key !== 'Tab') return;
		const done = event.currentTarget
			.closest('[data-picker-dialog]')
			?.querySelector<HTMLElement>('[data-picker-done]');
		if (!done) return;
		event.preventDefault();
		done.focus();
	}

	// The panel's title: the field's own name, read as it opens and kept while it closes, so a
	// sheet holds its words until it has slid away instead of losing them as it starts.
	let titled = '';
	const title = $derived.by(() => {
		if (sheetTitle) return sheetTitle;
		if (typeof document === 'undefined') return '';
		if (!ctx.isOpen) return titled;
		const text = (id: string) => document.getElementById(id)?.textContent?.trim() ?? '';
		if (ctx.labelId && text(ctx.labelId)) return (titled = text(ctx.labelId));
		// A row of a settings list names the select through the root's `aria-labelledby`; the
		// trigger's own id, which reads the value, is left out.
		const named = (ctx.ariaLabelledBy ?? '')
			.split(/\s+/)
			.filter((id) => id && id !== ctx.triggerRef?.id)
			.map(text)
			.filter(Boolean)
			.join(' ');
		return (titled = named || ctx.ariaLabel || '');
	});

	// The value as the sheet opened, which a `Select.SheetAction` of the `cancel` tone puts back.
	let openedWith = new Set<SelectKey>();
	let wasOpen = false;
	$effect.pre(() => {
		const open = ctx.isOpen;
		if (open && !wasOpen) openedWith = new Set(untrack(() => ctx.selectedKeys));
		wasOpen = open;
	});

	// The parts of the sheet written among the options, drawn here in their place.
	const parts = $state<{ bar: Snippet | null; footer: Snippet | null }>({
		bar: null,
		footer: null
	});
	setSelectSheetContext({
		get mode() {
			return mode;
		},
		get title() {
			return title;
		},
		register(slot, draw) {
			parts[slot] = draw;
			return () => {
				if (parts[slot] === draw) parts[slot] = null;
			};
		},
		restore() {
			ctx.commitSelection(new Set(openedWith));
		}
	});

	// A scroller thins its rows out at an edge it goes on past; a row brought into view lands clear
	// of that fade.
	// A virtual list scrolls a row flush with its edge, with no clear room: the fade steps aside
	// while the keyboard walks it.
	const listClasses = $derived(
		cn(
			'flex flex-col gap-0.5 overflow-y-auto scroll-py-6 outline-hidden',
			virtualizer
				? 'scroll-fade-y has-[[role=option][data-focus-visible]]:mask-none'
				: 'scroll-blur-y'
		)
	);
</script>

{#if mode === 'popover'}
	<!--
		The panel grows from the edge that faces the field, read from the side it opened on: from the
		centre, a tall panel's near edge slid toward the field while it faded in. Its way in and
		out is the kit's overlay motion: only opacity and scale move.
	-->
	<SelectPrimitive.Popover
		data-presentation="popover"
		class={cn(
			'bg-overlay glass text-body text-ink w-(--trigger-width) min-w-32 overflow-hidden rounded-[var(--panel-radius,0.75rem)] shadow-lg',
			overlayMotion.panel,
			'origin-(--transform-origin)',
			className
		)}
		{offset}
		{...restProps}
	>
		<SelectPrimitive.List
			{@attach markFits}
			class={cn(listClasses, 'max-h-60 p-[var(--panel-pad,0.25rem)]', listClass)}
			{items}
			{virtualizer}
			{getItemKey}
			{getItemText}
			{children}
		/>
	</SelectPrimitive.Popover>
{:else}
	<!--
		A sheet or a dialog, opened and closed by the select; a choice closes it as the popover's
		does. In a sheet a `Select.SheetBar` among the options takes the default bar's place. Both
		draw a `Select.SheetFooter` under the list.
	-->
	<PickerPanel.Root
		form={mode}
		open={ctx.isOpen}
		triggerRef={ctx.triggerRef}
		onClose={() => ctx.close('imperative-action')}
		{title}
		done={mode === 'sheet' || multiple || parts.bar ? (doneLabel ?? labels.done) : undefined}
		bar={mode === 'sheet' ? (parts.bar ?? undefined) : undefined}
		footer={mode === 'sheet' ? (parts.footer ?? undefined) : undefined}
		class={dialogClass}
		{sheetClass}
		{backdrop}
		sheetProps={{ 'data-select-sheet': '' }}
	>
		<SelectPrimitive.List
			{@attach markFits}
			class={cn(
				listClasses,
				'min-h-0 flex-1',
				mode === 'sheet'
					? [
							// A sheet's rows are a field's height, and their text starts where the bar's does.
							'[&_[role=option]]:text-ink [--row-height:var(--control-height,1.625rem)]',
							'px-[calc(var(--overlay-px,0.75rem)-var(--row-px,0.375rem))] pt-1 pb-3'
						]
					: 'p-[var(--panel-pad,0.25rem)]',
				listClass
			)}
			onkeydowncapture={mode === 'dialog' && multiple ? toDone : undefined}
			{items}
			{virtualizer}
			{getItemKey}
			{getItemText}
			{children}
		/>
	</PickerPanel.Root>
{/if}
