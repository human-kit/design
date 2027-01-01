<script lang="ts" generics="T extends object = object">
	import {
		Select as SelectPrimitive,
		useSelectContext,
		type SelectKey
	} from '@human-kit/ui/select';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import { untrack, type ComponentProps, type Snippet } from 'svelte';
	import { overlayMotion } from '@registry/lib/overlay-motion';
	import { cn } from '@registry/lib/utils';
	import { presentationLatch, type Presentation } from '@registry/lib/presentation';
	import { useLabels } from '@registry/lib/labels';
	import * as Drawer from '@registry/ui/drawer';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { underOverlay, type Under } from '@registry/lib/scroll-under';
	import { setSelectSheetContext } from './select-sheet-context';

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
		 * keeps the field and its options in one glance. `popover` and `sheet` force one. The sheet
		 * has a bar with the title and a button that closes it, and rows as tall as a field.
		 */
		presentation?: Presentation;
		/**
		 * @deprecated Use `presentation`: `always` is `presentation="sheet"`, and `touch` is the
		 * default, `auto`, now on a phone only.
		 */
		sheet?: 'touch' | 'always';
		/**
		 * The title of the sheet. The default is the field's name: the text of `Select.Label`, of
		 * what the root's `aria-labelledby` points at, or its `aria-label`.
		 */
		sheetTitle?: string;
		/**
		 * The CSS class names of the sheet. `class` is the popover's: a width set for the popover
		 * (`w-56`) would squeeze the sheet, which spans the screen.
		 */
		sheetClass?: string;
		/** The words of the button that closes the sheet. A `Select.SheetBar` replaces it. */
		doneLabel?: string;
		/**
		 * The options, or with `items`, a snippet that draws one. Among the options, a
		 * `Select.SheetBar` replaces the sheet's bar and a `Select.SheetFooter` adds a footer under
		 * the list; in a popover they draw nothing.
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
		doneLabel,
		children,
		...restProps
	}: Props = $props();

	const ctx = useSelectContext('Select.Content');
	const labels = useLabels();

	// Popover or sheet, decided as the list opens, where the device is known, and kept while it
	// closes, so the sheet slides away instead of turning into a popover on its way out. The old
	// `sheet` prop still says it when `presentation` does not.
	const latch = presentationLatch('popover');
	const mode = $derived(latch(ctx.isOpen, presentation ?? (sheet === 'always' ? 'sheet' : 'auto')));

	// The sheet's title: the field's own name, read as it opens and kept while it closes, so the
	// bar holds its words until the sheet has slid away instead of losing them as it starts.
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

	const listClasses = 'flex flex-col gap-0.5 overflow-y-auto outline-hidden';

	// The sheet's rows pass under its bar and its footer, as a drawer's body does. Not a
	// virtualized list, whose rows are placed by a scroll that room would shift.
	let under = $state<Under>();
</script>

{#if mode === 'sheet'}
	<!--
		The sheet: the kit's drawer, opened and closed by the select. A press outside, a swipe down,
		the Escape key and the button in the bar all close the select; a choice closes it as the
		popover's does. Its rows are a field's height, and their text starts where the bar's does.
		A `Select.SheetBar` among the options takes the default bar's place, and a
		`Select.SheetFooter` stands under the list.
	-->
	<DrawerPrimitive.Root
		side="bottom"
		open={ctx.isOpen}
		controlledOpen
		triggerRef={ctx.triggerRef}
		onOpenChange={(open) => {
			if (!open) ctx.close('imperative-action');
		}}
	>
		<Drawer.Content
			side="bottom"
			size="sm"
			data-select-sheet
			data-presentation="sheet"
			class={sheetClass}
		>
			{#if parts.bar}
				{@render parts.bar()}
			{:else}
				<Drawer.Bar>
					<Drawer.Title>{title}</Drawer.Title>
					{#snippet end()}
						<Drawer.Action tone="confirm" close>{doneLabel ?? labels.done}</Drawer.Action>
					{/snippet}
				</Drawer.Bar>
			{/if}
			<SelectPrimitive.List
				class={cn(
					listClasses,
					'min-h-0 flex-1 [--row-height:var(--control-height,1.625rem)]',
					// No pointer rests on a row of a sheet: each is in full ink, as the menu's.
					'[&_[role=option]]:text-ink',
					'px-[calc(var(--overlay-px,0.75rem)-var(--row-px,0.375rem))] pt-1 pb-3',
					listClass
				)}
				{@attach !virtualizer && underOverlay((next) => (under = next))}
				{items}
				{virtualizer}
				{getItemKey}
				{getItemText}
				{children}
			/>
			{#if under}<ScrollEdge.Beside {under} />{/if}
			{@render parts.footer?.()}
		</Drawer.Content>
	</DrawerPrimitive.Root>
{:else}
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
			'data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom',
			className
		)}
		{offset}
		{...restProps}
	>
		<SelectPrimitive.List
			class={cn(listClasses, 'max-h-60 p-[var(--panel-pad,0.25rem)]', listClass)}
			{items}
			{virtualizer}
			{getItemKey}
			{getItemText}
			{children}
		/>
	</SelectPrimitive.Popover>
{/if}
