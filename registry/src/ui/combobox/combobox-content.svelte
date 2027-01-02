<!--
	Where the list of a combobox shows: the popover under the field, or a panel, a sheet or a
	dialog, with a search box of its own at its head. The field's input stays the field's: the
	panel's box only filters, and walks the rows with the arrows.
-->
<script lang="ts">
	import { ComboBox as ComboboxPrimitive, useComboBoxContext } from '@human-kit/ui/combobox';
	import Search from '@lucide/svelte/icons/search';
	import { untrack, type ComponentProps } from 'svelte';
	import * as PickerPanel from '@registry/ui/picker-panel';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import { presentationLatch, type PickerPresentation } from '@registry/lib/presentation';
	import type { FieldVariant } from '@registry/lib/field-recipe';
	import { searchHead } from '@registry/lib/search-head';
	import { useLabels } from '@registry/lib/labels';
	import { cn } from '@registry/lib/utils';
	import { comboboxVariants } from './combobox-variants';
	import ComboboxList from './combobox-list.svelte';

	type Props = {
		presentation?: PickerPresentation;
		sheetTitle?: string;
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		doneLabel?: string;
		searchVariant?: FieldVariant;
		placeholder?: string;
		emptyText?: string;
		listLabel?: string;
		virtualizer?: { rowHeight?: number; overscan?: number };
		closeOnSelect?: boolean;
		onInputChange?: (value: string) => void;
		children?: ComponentProps<typeof ComboboxList>['children'];
	};

	let {
		presentation = 'auto',
		sheetTitle,
		sheetClass,
		dialogClass,
		backdrop,
		doneLabel,
		searchVariant,
		placeholder,
		emptyText,
		listLabel,
		virtualizer,
		closeOnSelect,
		onInputChange,
		children
	}: Props = $props();

	const ctx = useComboBoxContext();
	const labels = useLabels();
	const styles = comboboxVariants();
	const head = $derived(searchHead(searchVariant));

	const latch = presentationLatch<'popover' | 'dialog'>('popover');
	// A combobox is typed in, so `auto` keeps its popover on a phone too: the field stays in view.
	const asked = $derived(presentation === 'auto' ? 'popover' : presentation);
	const mode = $derived(latch(ctx.isOpen, asked));
	$effect(() => {
		PickerPanel.preload(asked);
	});

	// The panel's name, the field's, read as it opens and kept while it closes.
	let titled = '';
	const title = $derived.by(() => {
		if (sheetTitle) return sheetTitle;
		if (typeof document === 'undefined') return '';
		const input = ctx.inputRef as HTMLInputElement | null;
		if (!ctx.isOpen || !input) return titled;
		const text = (node?: Element | null) => node?.textContent?.trim() ?? '';
		const labelled = (input.getAttribute('aria-labelledby') ?? '')
			.split(/\s+/)
			.map((id) => text(document.getElementById(id)))
			.filter(Boolean)
			.join(' ');
		return (titled = labelled || input.getAttribute('aria-label') || text(input.labels?.[0]));
	});

	// While a panel is open the focus is in it, which is not the field's blur. Set after the update,
	// not before it: the popover that a first panel replaces puts the flag back as it goes.
	$effect(() => {
		if (ctx.isOpen && mode !== 'popover') untrack(() => ctx.setShouldCloseOnBlur(false));
	});

	// Before the update that takes the panel away, so the field is ready for its focus.
	let wasOpen = false;
	$effect.pre(() => {
		const open = ctx.isOpen;
		if (wasOpen && !open && mode !== 'popover') untrack(leave);
		wasOpen = open;
	});

	// Closed, the field takes back the text of its value.
	function leave() {
		if (ctx.inputRef) quiet(ctx.inputRef as HTMLInputElement);
		ctx.setShouldCloseOnBlur(true);
		ctx.handleInputBlur();
		// A remote list was filtered by the panel's search: ask for the whole one again.
		if (ctx.filter === null && ctx.selectionMode === 'single' && ctx.selectedValue.size) {
			onInputChange?.('');
		}
	}

	// The focus goes back to the field: on touch, without the keyboard that typing there raises.
	function quiet(input: HTMLInputElement) {
		if (!matchMedia('(pointer: coarse)').matches) return;
		const restore = () => {
			input.removeAttribute('inputmode');
			input.removeEventListener('pointerdown', restore);
			input.removeEventListener('blur', restore);
		};
		input.setAttribute('inputmode', 'none');
		input.addEventListener('pointerdown', restore);
		input.addEventListener('blur', restore);
	}

	function type(text: string) {
		// Emptying the field's input empties the value. A search box that is emptied only stops
		// filtering.
		if (!text && ctx.selectionMode === 'single' && ctx.selectedValue.size) {
			ctx.open();
			if (ctx.filter === null) onInputChange?.('');
			return;
		}
		ctx.setInputValue(text);
	}

	// With these the field's input walks its chips; the panel has none to walk.
	const CHIP_KEYS = ['ArrowLeft', 'ArrowRight', 'Backspace'];

	function keys(event: KeyboardEvent) {
		if (ctx.selectionMode === 'multiple' && CHIP_KEYS.includes(event.key)) return;
		ctx.handleKeydown(event);
	}

	// A press on a row leaves the focus, and a phone's keyboard, with the search box.
	const keepFocus = (event: MouseEvent) => event.preventDefault();

	const listEnds = $derived(
		virtualizer
			? 'scroll-fade-y has-[[role=option][data-focus-visible]]:mask-none'
			: 'scroll-blur-y'
	);
</script>

{#snippet list(className: string)}
	<ComboboxList
		aria-label={listLabel ?? labels.options}
		emptyPlaceholder={emptyText ?? labels.noResults}
		class={className}
		{virtualizer}
		{children}
	/>
{/snippet}

{#snippet search()}
	<!-- In a sheet the head keeps to the sheet's side room, as its rows do. -->
	<label class={cn(head.box, mode === 'sheet' && 'mx-(--overlay-px,0.75rem)')}>
		<Search class={head.icon} aria-hidden="true" />
		<input
			class={head.input}
			type="text"
			role="combobox"
			aria-expanded="true"
			aria-autocomplete="list"
			aria-controls="combobox-listbox-{ctx.instanceId}"
			aria-activedescendant={ctx.focusedItemId === null
				? undefined
				: `combobox-item-${ctx.instanceId}-${ctx.focusedItemId}`}
			aria-label={title || labels.search}
			placeholder={placeholder?.trim() || labels.search}
			autocomplete="off"
			autocorrect="off"
			spellcheck="false"
			value={ctx.inputValue}
			oninput={(event) => type(event.currentTarget.value)}
			onkeydown={keys}
		/>
	</label>
{/snippet}

{#if mode === 'popover'}
	<ComboboxPrimitive.Popover offset={4} class={styles.popover()} data-presentation="popover">
		{@render list(styles.list({ class: listEnds }))}
	</ComboboxPrimitive.Popover>
{:else}
	<PickerPanel.Root
		form={mode}
		open={ctx.isOpen}
		triggerRef={ctx.inputRef}
		onClose={() => ctx.close()}
		{title}
		done={mode === 'sheet' || !(closeOnSelect ?? ctx.selectionMode === 'single')
			? (doneLabel ?? labels.done)
			: undefined}
		{search}
		class={dialogClass}
		{sheetClass}
		{backdrop}
		sheetProps={{ 'data-combobox-sheet': '' }}
	>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="flex min-h-0 flex-1 flex-col" onmousedown={keepFocus}>
			{@render list(
				styles.list({
					class: [
						'max-h-none min-h-0 flex-1',
						mode === 'sheet' && [
							'[--row-height:var(--control-height,1.625rem)] [&_[role=option]]:text-ink',
							'px-[calc(var(--overlay-px,0.75rem)-var(--row-px,0.375rem))] pb-3'
						],
						listEnds
					]
				})
			)}
		</div>
	</PickerPanel.Root>
{/if}
