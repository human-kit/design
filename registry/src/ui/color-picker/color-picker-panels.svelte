<!-- What the colour field opens: the picker in a popover, a sheet or a dialog. -->
<script lang="ts">
	import { Popover as PopoverPrimitive } from '@human-kit/ui/popover';
	import type { Snippet } from 'svelte';
	import * as PickerPanel from '@registry/ui/picker-panel';
	import * as Popover from '@registry/ui/popover';
	import type { Backdrop } from '@registry/lib/overlay-motion';
	import { cn } from '@registry/lib/utils';

	type Props = {
		mode: 'popover' | 'sheet' | 'dialog';
		open: boolean;
		onOpenChange: (open: boolean) => void;
		trigger: HTMLButtonElement | null;
		title: string;
		done: string;
		dialogClass?: string;
		/** What is behind the sheet and the dialog: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		sheetClass?: string;
		body: Snippet;
	};

	let {
		mode,
		open,
		onOpenChange,
		trigger,
		title,
		done,
		dialogClass,
		sheetClass,
		backdrop,
		body
	}: Props = $props();
</script>

{#if mode === 'popover'}
	<PopoverPrimitive.Root {open} triggerRef={trigger ?? undefined} {onOpenChange}>
		<Popover.Content presentation="popover" aria-label={title}>
			{@render body()}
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
		class={cn('w-[min(20rem,calc(100vw-3rem))]', dialogClass)}
		{sheetClass}
		{backdrop}
		sheetProps={{ 'data-color-sheet': '' }}
	>
		<div class="min-h-0 overflow-y-auto px-3 pt-1 pb-3">
			{@render body()}
		</div>
	</PickerPanel.Root>
{/if}
