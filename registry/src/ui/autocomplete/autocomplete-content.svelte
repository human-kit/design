<!--
	An autocomplete behind a button: the search and its rows in a popover under the button, a sheet
	from the bottom of the screen or a dialog in the middle of it. One value: a row taken closes it.
	Several: it stays until `Done`.
-->
<script lang="ts">
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import type { FieldVariant } from '@registry/lib/field-recipe';
	import { useAutocompleteContext } from '@human-kit/ui/autocomplete';
	import type { Snippet } from 'svelte';
	import { createAttachmentKey } from 'svelte/attachments';
	import { useLabels } from '@registry/lib/labels';
	import { isPhone, presentationLatch, type PickerPresentation } from '@registry/lib/presentation';
	import type AutocompletePanels from './autocomplete-panels.svelte';

	/** What the button that opens it takes: spread them on it. */
	type TriggerProps = {
		type: 'button';
		'aria-haspopup': 'dialog';
		'aria-expanded': boolean;
		onclick: () => void;
		[key: symbol]: (node: HTMLElement) => () => void;
	};

	type Props = {
		open?: boolean;
		trigger: Snippet<[TriggerProps]>;
		/** The name of the panel, and of its search box. */
		title?: string;
		placeholder?: string;
		/**
		 * Where it shows. `auto`, the default, is a sheet on a phone and a popover under the button
		 * elsewhere. `sheet`, `dialog` and `popover` force one.
		 */
		presentation?: PickerPresentation;
		/** The CSS class names of the popover. */
		class?: string;
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		doneLabel?: string;
		/** The look of the search box, in every form. Filled, as every search. */
		searchVariant?: FieldVariant;
		/** The list, and what stands with it. */
		children: Snippet;
	};

	let {
		open = $bindable(false),
		trigger,
		title,
		placeholder,
		presentation = 'auto',
		class: className,
		sheetClass,
		dialogClass,
		backdrop,
		doneLabel,
		searchVariant,
		children
	}: Props = $props();

	const ctx = useAutocompleteContext();
	const labels = useLabels();
	const name = $derived(title ?? labels.options);

	let button = $state<HTMLElement | null>(null);
	const ref = createAttachmentKey();
	const triggerProps = $derived<TriggerProps>({
		type: 'button',
		'aria-haspopup': 'dialog',
		'aria-expanded': open,
		onclick: () => {
			if (!open) ctx.setInputValue('');
			open = !open;
		},
		[ref]: (node: HTMLElement) => {
			button = node;
			return () => (button = null);
		}
	});

	const latch = presentationLatch<'popover' | 'dialog'>('popover');
	const mode = $derived(latch(open, presentation));
	// The popover, the sheet and the dialog are fetched once the button is on the page: a list that
	// is always in sight has none of them, and does not pay for them.
	let Panels = $state.raw<typeof AutocompletePanels>();
	$effect(() => {
		void import('./autocomplete-panels.svelte').then((module) => (Panels = module.default));
	});
	// A phone's `auto` is the sheet, fetched before the finger asks.
	$effect(() => {
		const form = presentation === 'auto' ? (isPhone() ? 'sheet' : 'popover') : presentation;
		void import('@registry/ui/picker-panel').then((panel) => panel.preload(form));
	});
	const several = $derived(ctx.listboxCtx?.selectionMode === 'multiple');

	// A row taken, by a press or by Enter, closes a choice of one, the same row again too.
	function took() {
		if (!several) queueMicrotask(() => (open = false));
	}

	function takes(node: HTMLElement) {
		const press = (event: MouseEvent) => {
			const row = (event.target as Element).closest('[role="option"]');
			if (row && row.getAttribute('aria-disabled') !== 'true') took();
		};
		const enter = (event: KeyboardEvent) => {
			if (event.key === 'Enter' && !event.isComposing && ctx.focusedItemId !== null) took();
		};
		node.addEventListener('click', press);
		node.addEventListener('keydown', enter, true);
		return () => {
			node.removeEventListener('click', press);
			node.removeEventListener('keydown', enter, true);
		};
	}
</script>

{@render trigger(triggerProps)}

{#if Panels}
	<Panels
		{mode}
		{searchVariant}
		{open}
		onOpenChange={(next: boolean) => (open = next)}
		trigger={button}
		title={name}
		{placeholder}
		done={mode === 'sheet' || several ? (doneLabel ?? labels.done) : undefined}
		class={className}
		{sheetClass}
		{dialogClass}
		{backdrop}
		{takes}
		{children}
	/>
{/if}
