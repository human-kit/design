<script lang="ts" module>
	import type { Component } from 'svelte';

	/** One thing the palette can do or open. */
	export type CommandPaletteItem = {
		id: string;
		label: string;
		icon?: Component<Record<string, unknown>>;
		/** Its own shortcut, shown at the end of the row: `['Ctrl', 'N']`. */
		shortcut?: string[];
		/** More words it is found by: "appointment" for "New visit". */
		keywords?: string;
		/** A few words after the label that tell it from the others. The search reads them too. */
		description?: string;
		/** The heading it is listed under. */
		group?: string;
		onSelect: () => void;
	};
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { isComposing } from '@registry/lib/composition';
	import { useLabels } from '@registry/lib/labels';
	import { Command as CommandPrimitive } from '@human-kit/ui/command';
	import { overlayMotion, type Backdrop } from '@registry/lib/overlay-motion';
	import { isPhone, presentationLatch, type Presentation } from '@registry/lib/presentation';
	import type { FieldVariant } from '@registry/lib/field-recipe';
	import { searchHead } from '@registry/lib/search-head';
	import { cn } from '@registry/lib/utils';
	import { trackVisualViewport, viewportFit } from '@registry/lib/visual-viewport';
	import * as Kbd from '@registry/ui/kbd';
	import * as Spinner from '@registry/ui/spinner';
	import Search from '@lucide/svelte/icons/search';
	import SearchX from '@lucide/svelte/icons/search-x';
	import { markFits } from '@registry/lib/mark-fits';

	type Props = {
		open?: boolean;
		/** What is typed in the search. Bindable, to look the items up somewhere else. */
		query?: string;
		items: CommandPaletteItem[];
		/** `false` lists `items` as they are, for results already found and put in order. */
		filter?: boolean;
		/** Opens it with Ctrl K, or ⌘ K on a Mac, from anywhere on the page. */
		hotkey?: boolean;
		/** The dialog's name and the search's, read aloud. */
		label?: string;
		placeholder?: string;
		emptyText?: string;
		/**
		 * The ids listed first while nothing is typed, as the recent commands or the ones most
		 * likely now, under `suggestedLabel`.
		 */
		suggested?: string[];
		suggestedLabel?: string;
		/** Shows a spinner, and the word for it while there is no row: the items are on their way. */
		loading?: boolean;
		/** `auto`, on a phone, is a sheet from the bottom that stands on the keyboard. */
		presentation?: Presentation<'dialog'>;
		/**
		 * The keys at the foot, with what each does: a palette is used from the keyboard. Never on
		 * touch (a coarse pointer, or `data-density="touch"`), where there are no such keys.
		 */
		hints?: boolean;
		/** The words beside the keys, for a page in another language. */
		hintLabels?: { open: string; move: string; close: string };
		/**
		 * Draws only the rows near the viewport, for a palette of thousands of commands: every
		 * patient, every record. The search and the keys still cover all of them.
		 */
		virtualized?: boolean;
		/** What is behind: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		/** The look of the search box. Filled, as every search. */
		searchVariant?: FieldVariant;
		class?: string;
	};

	let {
		open = $bindable(false),
		query = $bindable(''),
		items,
		filter = true,
		hotkey = true,
		label: labelProp,
		placeholder: placeholderProp,
		emptyText: emptyTextProp,
		suggested,
		suggestedLabel: suggestedLabelProp,
		loading = false,
		presentation = 'auto',
		hints = true,
		hintLabels,
		virtualized = false,
		backdrop,
		searchVariant,
		class: className
	}: Props = $props();

	const labels = useLabels();
	const head = $derived(searchHead(searchVariant));
	const label = $derived(labelProp ?? labels.commandPalette);
	const placeholder = $derived(placeholderProp ?? labels.commandPlaceholder);
	const emptyText = $derived(emptyTextProp ?? labels.nothingMatches);
	const suggestedLabel = $derived(suggestedLabelProp ?? labels.suggestions);
	const hintText = $derived(
		hintLabels ?? { open: labels.hintOpen, move: labels.hintMove, close: labels.close }
	);

	const form = presentationLatch('dialog');
	const mode = $derived(form(open, presentation));

	// The phone's form brings the drawer with it, fetched only where it may be drawn: as the
	// palette mounts on a phone, so that it opens with no wait.
	let Sheet = $state.raw<typeof import('./command-palette-sheet.svelte').default>();
	const loadSheet = () =>
		import('./command-palette-sheet.svelte').then((module) => (Sheet = module.default));
	$effect(() => {
		if (presentation === 'sheet' || (presentation === 'auto' && isPhone())) loadSheet();
	});

	type Command = Omit<CommandPaletteItem, 'keywords' | 'shortcut' | 'onSelect'> & {
		keywords?: string[];
		keys?: string[];
		onAction: () => void;
	};

	const commands = $derived(
		items.map(({ keywords, shortcut, onSelect, ...item }): Command => ({
			...item,
			keywords: keywords?.split(/\s+/),
			keys: shortcut,
			// The sheet is not the primitive's dialog, which closes by itself.
			onAction: () => {
				open = false;
				onSelect();
			}
		}))
	);

	// With nothing typed the suggested ones lead, and are not listed a second time below.
	const listed = $derived.by(() => {
		if (query || !suggested?.length) return commands;
		const byId = new Map(commands.map((command) => [command.id, command]));
		const first = suggested.flatMap((id) => {
			const command = byId.get(id);
			return command ? [{ ...command, group: suggestedLabel }] : [];
		});
		const taken = new Set(first.map((command) => command.id));
		return [...first, ...commands.filter((command) => !taken.has(command.id))];
	});

	// Where the focus was, to give it back to: opened by its keys, there is no trigger to return
	// it to. Read before the update that brings the panel in and takes it.
	let returnTo = $state.raw<HTMLElement | null>(null);
	let wasOpen = false;
	$effect.pre(() => {
		const opening = open && !wasOpen;
		const closing = !open && wasOpen;
		wasOpen = open;
		if (opening) {
			untrack(() => {
				returnTo = document.activeElement as HTMLElement | null;
				// Cleared on the way in, not out: the list must not change while it fades away.
				query = '';
				if (mode === 'sheet') {
					holdKeyboard();
					// A window that became a phone's since the palette mounted.
					if (!Sheet) loadSheet();
				}
			});
		} else if (closing) {
			const target = untrack(() => returnTo);
			setTimeout(() => target?.isConnected && target.focus());
		}
	});

	// A phone raises its keyboard only for a focus made as the finger lifts, and the sheet's
	// search is not in the page yet: a stand-in takes the focus now, and the search takes it over.
	function holdKeyboard() {
		const stand = document.createElement('input');
		stand.tabIndex = -1;
		stand.className = 'fixed bottom-0 left-0 size-px text-[1rem] opacity-0';
		document.body.append(stand);
		stand.addEventListener('blur', () => stand.remove(), { once: true });
		stand.focus({ preventScroll: true });
	}

	// While open, the panel ends above a phone's keyboard.
	$effect(() => {
		if (open) return trackVisualViewport();
	});

	function onKeydown(event: KeyboardEvent) {
		if (!hotkey || event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
		if (isComposing(event)) return;
		event.preventDefault();
		open = !open;
	}

	// The row Enter would run. Under a finger, with nothing typed, no row is picked out yet.
	const marked = $derived(mode !== 'sheet' || query !== '');

	const rowClass = cn(
		'flex shrink-0 cursor-default items-center gap-2.5 outline-hidden select-none',
		'rounded-[var(--row-radius,0.5rem)] corner-control text-body text-ink transition-ink',
		'h-9 px-2.5 touch:h-11 touch:text-emphasis',
		'data-disabled:pointer-events-none data-disabled:opacity-45',
		'[&>svg]:text-ink-muted [&>svg]:size-4 [&>svg]:shrink-0 touch:[&>svg]:size-5'
	);
	// The rows fade at an edge they go on past, and a row brought into view lands clear of the fade.
	const listClass =
		'flex min-h-0 flex-1 flex-col gap-px overflow-y-auto overscroll-contain px-1.5 pb-1.5 scroll-blur-y [--scroll-fade-gap:1px] scroll-py-6 outline-hidden data-empty:hidden';
</script>

{#snippet rows()}
	<CommandPrimitive.List
		{@attach markFits}
		aria-label={label}
		virtualized={virtualized ? true : undefined}
		class={listClass}
		headingClass="px-2.5 pt-3 pb-1 text-small font-medium text-ink-muted"
		groupClass="flex shrink-0 flex-col gap-px"
	>
		{#snippet children(item: Command)}
			<CommandPrimitive.Item {item} class={cn(rowClass, marked && 'data-focused:bg-hover')}>
				{#if item.icon}<item.icon aria-hidden="true" />{/if}
				<span class="flex min-w-0 flex-1 items-baseline gap-2">
					<span class="truncate">{item.label}</span>
					{#if item.description}
						<span class="text-ink-muted min-w-0 flex-1 truncate">{item.description}</span>
					{/if}
				</span>
				{#if item.keys}
					<Kbd.Root variant="filled" keys={item.keys} aria-hidden="true" class="touch:hidden" />
				{/if}
			</CommandPrimitive.Item>
		{/snippet}
	</CommandPrimitive.List>
	<CommandPrimitive.Loading class="text-ink-muted flex justify-center py-10">
		{labels.loading}
	</CommandPrimitive.Loading>
	{#if !loading}
		<CommandPrimitive.Empty
			class="text-ink-muted flex flex-col items-center gap-2 px-4 py-10 text-center"
		>
			<SearchX class="text-ink-subtle size-6" aria-hidden="true" />
			{emptyText}
		</CommandPrimitive.Empty>
	{/if}
{/snippet}

{#snippet searchBox()}
	{#if loading}
		<Spinner.Root class={head.icon} aria-hidden="true" />
	{:else}
		<Search class={head.icon} aria-hidden="true" />
	{/if}
	<CommandPrimitive.Input aria-label={label} {placeholder} class={head.input} />
{/snippet}

<svelte:window onkeydown={onKeydown} />

<CommandPrimitive.Root
	items={listed}
	filter={filter ? undefined : null}
	{loading}
	bind:query
	bind:open
	escape="close"
>
	{#if mode === 'sheet'}
		{#if Sheet}
			<Sheet
				{open}
				triggerRef={returnTo}
				onClose={() => (open = false)}
				title={label}
				{backdrop}
				class={className}
				{searchBox}
				searchClass={head.box}
			>
				{@render rows()}
			</Sheet>
		{/if}
	{:else}
		<CommandPrimitive.Dialog>
			<CommandPrimitive.Portal>
				<CommandPrimitive.Overlay data-backdrop={backdrop} class={overlayMotion.backdrop} />
				<!-- High on the screen, not centred: the list grows down as it fills, and the search
				     stays where the eye found it. -->
				<CommandPrimitive.Content
					aria-label={label}
					data-presentation="dialog"
					class={cn(
						'flex w-[calc(100vw-2rem)] max-w-152 flex-col self-start overflow-hidden',
						viewportFit.high,
						'bg-overlay text-body text-ink glass rounded-[var(--panel-radius,0.75rem)] shadow-xl outline-hidden',
						overlayMotion.dialog,
						className
					)}
				>
					<label class={head.box}>{@render searchBox()}</label>
					{@render rows()}
					{#if hints}
						<div
							class="border-line text-small text-ink-muted touch:hidden flex shrink-0 items-center gap-4 border-t px-4 py-2"
							aria-hidden="true"
							data-command-hints
						>
							<span class="flex items-center gap-1.5"><Kbd.Root keys={['↵']} />{hintText.open}</span
							>
							<span class="flex items-center gap-1.5"
								><Kbd.Root keys={['↑↓']} />{hintText.move}</span
							>
							<span class="flex items-center gap-1.5">
								<Kbd.Root keys={['Esc']} />{hintText.close}
							</span>
						</div>
					{/if}
				</CommandPrimitive.Content>
			</CommandPrimitive.Portal>
		</CommandPrimitive.Dialog>
	{/if}
</CommandPrimitive.Root>
