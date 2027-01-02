<!-- What an autocomplete's button opens: the search and its rows in a popover, a sheet or a dialog. -->
<script lang="ts">
	import { Autocomplete as AutocompletePrimitive } from '@human-kit/ui/autocomplete';
	import { Popover as PopoverPrimitive } from '@human-kit/ui/popover';
	import Search from '@lucide/svelte/icons/search';
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import * as PickerPanel from '@registry/ui/picker-panel';
	import * as Popover from '@registry/ui/popover';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import type { FieldVariant } from '@registry/lib/field-recipe';
	import { searchHead } from '@registry/lib/search-head';
	import { cn } from '@registry/lib/utils';
	import Input from './autocomplete-input.svelte';

	type Props = {
		mode: 'popover' | 'sheet' | 'dialog';
		open: boolean;
		onOpenChange: (open: boolean) => void;
		trigger: HTMLElement | null;
		title: string;
		placeholder?: string;
		done?: string;
		searchVariant?: FieldVariant;
		class?: string;
		sheetClass?: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		/** Closes a choice of one as a row of it is taken. */
		takes: Attachment<HTMLElement>;
		children: Snippet;
	};

	let {
		mode,
		open,
		onOpenChange,
		trigger,
		title,
		placeholder,
		done,
		searchVariant,
		class: className,
		sheetClass,
		dialogClass,
		backdrop,
		takes,
		children
	}: Props = $props();

	const head = $derived(searchHead(searchVariant));
</script>

{#if mode === 'popover'}
	<PopoverPrimitive.Root {open} triggerRef={trigger ?? undefined} {onOpenChange}>
		<Popover.Content presentation="popover" flush class={cn('w-64', className)} aria-label={title}>
			<div class="flex min-h-0 flex-col" {@attach takes}>
				<Input variant={searchVariant} aria-label={title} {placeholder} />
				{@render children()}
			</div>
		</Popover.Content>
	</PopoverPrimitive.Root>
{:else}
	<PickerPanel.Root
		form={mode}
		{open}
		triggerRef={trigger}
		onClose={() => onOpenChange(false)}
		{title}
		{done}
		class={dialogClass}
		{sheetClass}
		{backdrop}
	>
		{#snippet search()}
			<label class={cn(head.box, mode === 'sheet' && 'mx-(--overlay-px,0.75rem)')} {@attach takes}>
				<Search class={head.icon} aria-hidden="true" />
				<AutocompletePrimitive.Input class={head.input} aria-label={title} {placeholder} />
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
