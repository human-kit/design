<!--
	An autocomplete behind a button: the search and its rows in a popover under the button, a sheet
	from the bottom of the screen or a dialog in the middle of it. One value: a row taken closes it.
	Several: it stays until `Done`.
-->
<script lang="ts">
	import {
		Autocomplete as AutocompletePrimitive,
		useAutocompleteContext
	} from '@human-kit/ui/autocomplete';
	import { Popover as PopoverPrimitive } from '@human-kit/ui/popover';
	import Search from '@lucide/svelte/icons/search';
	import type { Snippet } from 'svelte';
	import { createAttachmentKey } from 'svelte/attachments';
	import * as PickerPanel from '@registry/ui/picker-panel';
	import * as Popover from '@registry/ui/popover';
	import { useLabels } from '@registry/lib/labels';
	import { presentationLatch, type PickerPresentation } from '@registry/lib/presentation';
	import { searchHead } from '@registry/lib/search-head';
	import { cn } from '@registry/lib/utils';
	import Input from './autocomplete-input.svelte';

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
		doneLabel?: string;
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
		doneLabel,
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

{#if mode === 'popover'}
	<PopoverPrimitive.Root
		{open}
		triggerRef={button ?? undefined}
		onOpenChange={(next: boolean) => (open = next)}
	>
		<Popover.Content presentation="popover" flush class={cn('w-64', className)} aria-label={name}>
			<div class="flex min-h-0 flex-col" {@attach takes}>
				<Input aria-label={name} {placeholder} />
				{@render children()}
			</div>
		</Popover.Content>
	</PopoverPrimitive.Root>
{:else}
	<PickerPanel.Root
		form={mode}
		{open}
		triggerRef={button}
		onClose={() => (open = false)}
		title={name}
		done={mode === 'sheet' || several ? (doneLabel ?? labels.done) : undefined}
		class={dialogClass}
		{sheetClass}
	>
		{#snippet search()}
			<label
				class={cn(searchHead.row, mode === 'sheet' && 'px-(--overlay-px,0.75rem)')}
				{@attach takes}
			>
				<Search class={searchHead.icon} aria-hidden="true" />
				<AutocompletePrimitive.Input class={searchHead.input} aria-label={name} {placeholder} />
			</label>
		{/snippet}
		<div
			class={cn(
				'flex min-h-0 flex-1 flex-col [&_[role=listbox]]:max-h-none [&_[role=listbox]]:min-h-0 [&_[role=listbox]]:flex-1',
				mode === 'sheet' &&
					'[&_[role=listbox]]:px-[calc(var(--overlay-px,0.75rem)-var(--row-px,0.375rem))] [&_[role=listbox]]:pb-3'
			)}
			{@attach takes}
		>
			{@render children()}
		</div>
	</PickerPanel.Root>
{/if}
