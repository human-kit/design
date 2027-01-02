<!--
	The palette on a phone: the pickers' sheet, as tall as the screen leaves above the keyboard.
	The way out stands beside the search, in place of the corner's, and a swipe down puts it away.
	In a file of its own so that the drawer is fetched only where it is drawn.
-->
<script lang="ts" module>
	import { preload } from '@registry/ui/picker-panel';

	// Its panel comes with this file, and not at the first opening.
	preload('sheet');
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { useLabels } from '@registry/lib/labels';
	import { cn } from '@registry/lib/utils';
	import * as Drawer from '@registry/ui/drawer';
	import * as PickerPanel from '@registry/ui/picker-panel';
	import type { Backdrop } from '@registry/lib/overlay-motion';

	type Props = {
		open: boolean;
		triggerRef: HTMLElement | null;
		onClose: () => void;
		/** The name of the sheet, read aloud. */
		title: string;
		backdrop?: Backdrop;
		class?: string;
		/** The glass and the search's input. */
		searchBox: Snippet;
		/** The box around them. */
		searchClass: string;
		/** The list and what stands in for it. */
		children: Snippet;
	};

	let {
		open,
		triggerRef,
		onClose,
		title,
		backdrop,
		class: className,
		searchBox,
		searchClass,
		children
	}: Props = $props();

	const labels = useLabels();
</script>

<PickerPanel.Root
	form="sheet"
	{open}
	{triggerRef}
	{onClose}
	{title}
	{backdrop}
	sheetClass={cn('h-[100dvh]', className)}
>
	{#snippet bar()}
		<Drawer.Title class="sr-only">{title}</Drawer.Title>
	{/snippet}
	{#snippet search()}
		<div class="flex shrink-0 items-center pe-2">
			<label class={cn(searchClass, 'me-0 min-w-0 flex-1 pe-1')}>{@render searchBox()}</label>
			<Drawer.Action tone="cancel" close>{labels.cancel}</Drawer.Action>
		</div>
	{/snippet}
	{@render children()}
</PickerPanel.Root>
