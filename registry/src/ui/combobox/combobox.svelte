<script lang="ts">
	import { comboboxVariants, type ComboboxVariant, type ComboboxSize } from './combobox-variants';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import { useLabels } from '@registry/lib/labels';
	import { ComboBox as ComboboxPrimitive } from '@human-kit/ui/combobox';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import X from '@lucide/svelte/icons/x';
	import type { ComponentProps, Snippet } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { chipFieldVariants } from '@registry/lib/chip-field';
	import { chipMotion } from '@registry/lib/chip-motion';
	import ComboboxContent from './combobox-content.svelte';
	import type { FieldVariant } from '@registry/lib/field-recipe';
	import type { PickerPresentation } from '@registry/lib/presentation';

	type Props = Omit<ComponentProps<typeof ComboboxPrimitive.Root>, 'children'> & {
		/**
		 * The rows: `Combobox.Item`s, or, with `items`, a snippet that draws the row of one item.
		 */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		children?: Snippet | Snippet<[any]>;
		/**
		 * Draws only the rows near the viewport, for a list of thousands. It needs `items` on the
		 * root, which the combobox filters itself, and rows of one height.
		 */
		virtualizer?: { rowHeight?: number; overscan?: number };
		variant?: ComboboxVariant;
		size?: ComboboxSize;
		placeholder?: string;
		/** With `selectionMode="multiple"`, the content of the chip of a chosen value. Default: its text. */
		tag?: Snippet<[{ value: string | number; label: string }]>;
		/** Marks the field as refusing its value, for a `Field` with an error. */
		invalid?: boolean;
		'aria-describedby'?: string;
		/** What the list says when the text matches nothing. */
		emptyText?: string;
		/**
		 * Where the rows show. `auto`, the default, is the popover on every screen: the field stays in
		 * view. `sheet` opens them from the bottom of the screen and `dialog` in the middle of it, each
		 * with a search box of its own.
		 */
		presentation?: PickerPresentation;
		/** The name of the sheet and of the dialog. The default is the field's. */
		sheetTitle?: string;
		/** The CSS class names of the sheet and of the dialog, as a width. */
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		/** The words of the button that closes the sheet, or a dialog of several values. */
		doneLabel?: string;
		/** The look of the search box of the sheet and the dialog. Filled, as every search. */
		searchVariant?: FieldVariant;
		/** The names of the two buttons and of the list, read aloud. */
		toggleLabel?: string;
		clearLabel?: string;
		listLabel?: string;
	};

	let {
		value = $bindable(),
		inputValue = $bindable(),
		open = $bindable(),
		variant = 'filled',
		size = 'default',
		placeholder,
		selectionMode = 'single',
		tag,
		invalid = false,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		emptyText,
		toggleLabel,
		clearLabel,
		listLabel,
		presentation,
		sheetTitle,
		sheetClass,
		dialogClass,
		backdrop,
		doneLabel,
		searchVariant,
		items,
		virtualizer,
		class: className,
		children,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const hasSelection = $derived(Array.isArray(value) ? value.length > 0 : value != null);

	const styles = $derived(comboboxVariants({ variant, size }));
	const chips = $derived(chipFieldVariants({ variant, size }));
	const multiple = $derived(selectionMode === 'multiple');

	// A sheet or a dialog does not open on focus alone: tabbing past the field would trap the reader
	// in it, and the focus that comes back on close would open it again.
	const trigger = $derived.by(() => {
		const asked = restProps.trigger ?? 'press';
		const panel = presentation === 'sheet' || presentation === 'dialog';
		return asked === 'focus' && panel ? 'press' : asked;
	});

	// The primitive knows the name of a chosen value only once its row has been drawn or taken: until
	// then it says the id. `items` has the name from the start, on the server too.
	function named(item: { value: string | number; label: string }) {
		if (item.label !== String(item.value)) return item;
		const row = (items as Record<string, unknown>[] | undefined)?.find(
			(row) => (row?.id ?? row?.value) === item.value
		);
		const label = row?.textValue ?? row?.name ?? row?.label;
		return typeof label === 'string' ? { ...item, label } : item;
	}

	// The box is taller than its text field: a press beside the chips is a press on the field.
	function pressBeside(event: MouseEvent & { currentTarget: HTMLElement }) {
		if (event.target !== event.currentTarget) return;
		event.preventDefault();
		const input = event.currentTarget.querySelector('input');
		if (!input || input.disabled) return;
		input.focus();
		if (!input.readOnly && trigger === 'press') open = true;
	}
</script>

{#snippet input()}
	<!-- A blank placeholder all the same: `:placeholder-shown` is how the empty field is known. -->
	<ComboboxPrimitive.Input
		placeholder={placeholder || (multiple ? ' ' : undefined)}
		aria-label={ariaLabel}
		aria-labelledby={labelledBy}
		aria-describedby={describedBy}
		aria-invalid={invalid || undefined}
		data-chip-input={multiple ? '' : undefined}
		class={multiple ? chips.input() : styles.input()}
	/>
{/snippet}

<!--
	Name it with `aria-label`, or with a `Field`: the field's label names it through
	`aria-labelledby`. The rows are `Combobox.Item`, each with an `id` and the text it shows.
-->
<ComboboxPrimitive.Root
	bind:value
	bind:inputValue
	bind:open
	{items}
	{selectionMode}
	aria-label={ariaLabel}
	aria-labelledby={labelledBy}
	class={multiple
		? chips.control({ class: [styles.chips(), className] })
		: styles.root({ class: className })}
	{...restProps}
	{trigger}
>
	{#if multiple}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class={chips.content()} onmousedown={pressBeside} {@attach chipMotion}>
			<ComboboxPrimitive.Tags class={chips.list()} aria-label={labels.selectedValues}>
				{#snippet children({ item: chosen })}
					{@const item = named(chosen)}
					<ComboboxPrimitive.Tag data-chip="" class={chips.tag()}>
						<span class={chips.tagText()}>
							{#if tag}{@render tag(item)}{:else}{item.label}{/if}
						</span>
						<ComboboxPrimitive.TagRemove
							aria-label={labels.removeTag(item.label)}
							class={chips.remove()}><X aria-hidden="true" /></ComboboxPrimitive.TagRemove
						>
					</ComboboxPrimitive.Tag>
				{/snippet}
			</ComboboxPrimitive.Tags>
			{@render input()}
		</div>
	{:else}
		{@render input()}
	{/if}
	<ComboboxPrimitive.Clear
		aria-label={clearLabel ?? (hasSelection ? labels.clearSelection : labels.clearInput)}
		class={styles.button({ class: styles.clear() })}
	>
		<X aria-hidden="true" />
	</ComboboxPrimitive.Clear>
	<!-- Read-only, it opens nothing: no chevron, and its room stays so the text does not move. -->
	<ComboboxPrimitive.Trigger
		aria-label={toggleLabel ?? labels.showOptions}
		class={styles.button({ class: [styles.toggle(), restProps.readonly && 'invisible'] })}
	>
		<ChevronDown aria-hidden="true" class={cn(styles.chevron(), open && 'rotate-180')} />
	</ComboboxPrimitive.Trigger>
	<ComboboxPrimitive.Status />
	<ComboboxContent
		{presentation}
		{sheetTitle}
		{sheetClass}
		{dialogClass}
		{backdrop}
		{doneLabel}
		{searchVariant}
		{placeholder}
		{emptyText}
		{listLabel}
		{virtualizer}
		{children}
		closeOnSelect={restProps.closeOnSelect}
		onInputChange={restProps.onInputChange}
	/>
</ComboboxPrimitive.Root>
