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
		onSelect: () => void;
	};
</script>

<script lang="ts">
	import { useLabels } from '@registry/lib/labels';
	import { Autocomplete as AutocompletePrimitive } from '@human-kit/ui/autocomplete';
	import { Dialog as DialogPrimitive } from '@human-kit/ui/dialog';
	import { cn } from '@registry/lib/utils';
	import { trackVisualViewport, viewportFit } from '@registry/lib/visual-viewport';
	import * as Autocomplete from '@registry/ui/autocomplete';
	import * as Kbd from '@registry/ui/kbd';
	import Search from '@lucide/svelte/icons/search';

	type Props = {
		open?: boolean;
		items: CommandPaletteItem[];
		/** Opens it with Ctrl K, or ⌘ K on a Mac, from anywhere on the page. */
		hotkey?: boolean;
		/** The dialog's name and the search's, read aloud. */
		label?: string;
		placeholder?: string;
		emptyText?: string;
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
		class?: string;
	};

	let {
		open = $bindable(false),
		items,
		hotkey = true,
		label: labelProp,
		placeholder: placeholderProp,
		emptyText: emptyTextProp,
		hints = true,
		hintLabels,
		virtualized = false,
		class: className
	}: Props = $props();

	const labels = useLabels();
	const label = $derived(labelProp ?? labels.commandPalette);
	const placeholder = $derived(placeholderProp ?? labels.commandPlaceholder);
	const emptyText = $derived(emptyTextProp ?? labels.nothingMatches);
	const hintText = $derived(
		hintLabels ?? { open: labels.hintOpen, move: labels.hintMove, close: labels.close }
	);

	// A row is 26px (`h-6.5`) and the list puts 2px between rows: the list measures the gap.
	const ROW_HEIGHT = 26;

	const rowClass = cn(
		'flex h-6.5 shrink-0 cursor-default items-center gap-2 rounded-lg ps-1.5 pe-1',
		'text-body text-ink-muted transition-ink outline-hidden select-none',
		'hovered:bg-hover hovered:text-ink data-focused:bg-hover data-focused:text-ink',
		'data-disabled:pointer-events-none data-disabled:opacity-45',
		'[&>svg]:text-ink-subtle [&>svg]:size-4 [&>svg]:shrink-0'
	);

	function textOf(item: CommandPaletteItem) {
		return item.keywords ? `${item.label} ${item.keywords}` : item.label;
	}

	let query = $state('');
	let panel = $state<HTMLElement | null>(null);
	let returnTo: HTMLElement | null = null;

	// The search takes the focus each time it opens, once the panel is in the page, and gives it
	// back to where it was when it closes: opened by its keys, there is no trigger for the dialog
	// to return it to.
	$effect(() => {
		if (open) returnTo ??= document.activeElement as HTMLElement | null;
		else if (returnTo) {
			const target = returnTo;
			returnTo = null;
			setTimeout(() => target.isConnected && target.focus());
		}
	});
	// The panel is inert for its first moments while the dialog takes it in, and a dialog closed a
	// moment before may hand the focus back to the page when its exit ends, after this one has
	// opened. So the search takes the focus as soon as the panel lets it, and for the first second
	// a focus that falls out of the panel is brought back; one moved within it, by a click or by
	// Tab, is left alone. Driven by events, not frames: a tab in the background runs few frames.
	$effect(() => {
		if (!open || !panel) return;
		const area = panel;
		const input = area.querySelector<HTMLInputElement>('input');
		const content = area.closest<HTMLElement>('[data-dialog-content]');
		const until = performance.now() + 1000;
		const pull = () => {
			if (performance.now() < until && !area.contains(document.activeElement)) input?.focus();
		};
		const onFocusOut = (event: FocusEvent) => {
			if (!event.relatedTarget) setTimeout(pull);
		};
		const observer = new MutationObserver(pull);
		if (content) observer.observe(content, { attributes: true, attributeFilter: ['inert'] });
		document.addEventListener('focusin', pull);
		area.addEventListener('focusout', onFocusOut);
		pull();
		const retry = setTimeout(pull, 50);
		return () => {
			observer.disconnect();
			clearTimeout(retry);
			document.removeEventListener('focusin', pull);
			area.removeEventListener('focusout', onFocusOut);
		};
	});

	// While open, the panel ends above a phone's keyboard.
	$effect(() => {
		if (open) return trackVisualViewport();
	});

	function onKeydown(event: KeyboardEvent) {
		if (!hotkey || event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
		event.preventDefault();
		open = !open;
	}

	function onEscape(event: KeyboardEvent) {
		if (event.key !== 'Escape') return;
		event.preventDefault();
		event.stopPropagation();
		open = false;
		query = '';
	}

	function run(selection: Set<string | number>) {
		const item = items.find((entry) => selection.has(entry.id));
		if (!item) return;
		open = false;
		query = '';
		item.onSelect();
	}
</script>

{#snippet row(item: CommandPaletteItem)}
	<AutocompletePrimitive.Item id={item.id} textValue={textOf(item)} class={rowClass}>
		{#if item.icon}<item.icon aria-hidden="true" />{/if}
		<span class="min-w-0 flex-1 truncate">{item.label}</span>
		{#if item.shortcut}
			<Kbd.Root variant="filled" keys={item.shortcut} aria-hidden="true" />
		{/if}
	</AutocompletePrimitive.Item>
{/snippet}

<svelte:window onkeydown={onKeydown} />

<DialogPrimitive.Root bind:open>
	<DialogPrimitive.Portal>
		<DialogPrimitive.Overlay
			class={cn(
				'fixed inset-0 bg-black/20 backdrop-blur-sm',
				'data-entering:animate-in data-entering:fade-in-0 data-entering:animation-duration-[100ms]',
				'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:animation-duration-[100ms]'
			)}
		/>
		<!-- High on the screen, not centred: the list grows down as it fills, and the search
		     row stays where the eye found it. With a phone's keyboard up, it ends above it. -->
		<DialogPrimitive.Content
			class={cn(
				'flex w-[calc(100vw-2rem)] max-w-136 flex-col self-start overflow-hidden',
				viewportFit.high,
				'bg-overlay glass text-body text-ink rounded-[var(--panel-radius,0.75rem)] shadow-xl outline-hidden',
				'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95 data-entering:animation-duration-[100ms]',
				'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95 data-exiting:animation-duration-[100ms]',
				className
			)}
		>
			<DialogPrimitive.Title class="sr-only">{label}</DialogPrimitive.Title>
			<!-- Escape closes at once: the search row would spend it clearing the text, and a palette
			     is put away with one key. -->
			<div class="contents" bind:this={panel} onkeydowncapture={onEscape}>
				<Autocomplete.Root
					bind:inputValue={query}
					class="min-h-0 flex-1"
					items={virtualized ? items : undefined}
					getItemText={(item) => textOf(item as CommandPaletteItem)}
				>
					<!-- The search is the panel's head, a step darker, not a box inside it: the glass and the
					     text stand on the rows' column (the list's 4px and a row's 6px), so it reads as the
					     first line of the list. -->
					<label
						class="border-line bg-surface-muted flex h-10 shrink-0 cursor-text items-center gap-2 border-b px-2.5"
					>
						<Search class="text-ink-subtle size-4 shrink-0" aria-hidden="true" />
						<AutocompletePrimitive.Input
							aria-label={label}
							{placeholder}
							class="text-ink placeholder:text-ink-subtle h-full min-w-0 flex-1 bg-transparent outline-hidden"
						/>
					</label>
					{#if virtualized}
						<Autocomplete.List
							aria-label={label}
							class="max-h-none min-h-0 flex-1"
							onChange={run}
							virtualizer={{ rowHeight: ROW_HEIGHT }}
						>
							{#snippet children(item: CommandPaletteItem)}
								{@render row(item)}
							{/snippet}
							{#snippet empty()}
								<Autocomplete.Empty class="h-auto justify-center py-10 ps-1.5"
									>{emptyText}</Autocomplete.Empty
								>
							{/snippet}
						</Autocomplete.List>
					{:else}
						<Autocomplete.List aria-label={label} class="max-h-none min-h-0 flex-1" onChange={run}>
							{#each items as item (item.id)}
								{@render row(item)}
							{/each}
							<Autocomplete.Empty class="h-auto justify-center py-10 ps-1.5"
								>{emptyText}</Autocomplete.Empty
							>
						</Autocomplete.List>
					{/if}
				</Autocomplete.Root>
				{#if hints}
					<!-- The first key sits as far from the left edge as from the top and the bottom. Gone on
					     touch: a phone has no such keys, and the row would take height from the list
					     above the on-screen keyboard. -->
					<div
						class="border-line bg-surface-muted text-small text-ink-muted touch:hidden flex shrink-0 items-center gap-4 border-t p-2"
						aria-hidden="true"
						data-command-hints
					>
						<span class="flex items-center gap-1.5"><Kbd.Root keys={['↵']} />{hintText.open}</span>
						<span class="flex items-center gap-1.5"><Kbd.Root keys={['↑↓']} />{hintText.move}</span>
						<span class="flex items-center gap-1.5"
							><Kbd.Root keys={['Esc']} />{hintText.close}</span
						>
					</div>
				{/if}
			</div>
		</DialogPrimitive.Content>
	</DialogPrimitive.Portal>
</DialogPrimitive.Root>
