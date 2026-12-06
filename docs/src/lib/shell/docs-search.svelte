<script lang="ts">
	import { Autocomplete as AutocompletePrimitive } from '@human-kit/ui/autocomplete';
	import { Dialog as DialogPrimitive } from '@human-kit/ui/dialog';
	import { buttonVariants } from '@registry/ui/button';
	import * as Kbd from '@registry/ui/kbd';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Search from '@lucide/svelte/icons/search';
	import { onMount, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { loadSearchIndex, searchIndex, type Prepared, type SearchRecord } from './search';

	const EMPTY_SELECTION: string[] = [];

	let open = $state(false);
	let query = $state('');
	let shortcut = $state('Ctrl K');
	let entries = $state.raw<Prepared[] | null>(null);
	let loading = $state(false);
	let failed = $state(false);
	let panel = $state<HTMLElement | null>(null);
	let returnTo: HTMLElement | null = null;
	let navigating = false;

	onMount(() => {
		const platform = navigator.platform || navigator.userAgent;
		if (/(Mac|iPhone|iPad|iPod)/i.test(platform)) shortcut = '⌘ K';
	});

	function ensureIndex() {
		if (entries || loading) return;
		loading = true;
		failed = false;
		loadSearchIndex(resolve('/search-index.json'))
			.then((loaded) => {
				entries = loaded;
			})
			.catch(() => {
				failed = true;
			})
			.finally(() => {
				loading = false;
			});
	}

	const trimmed = $derived(query.trim());
	const groups = $derived(trimmed && entries ? searchIndex(entries, trimmed) : []);
	const hitsById = $derived(
		new Map<string, SearchRecord>(
			groups.flatMap((group) => group.items.map((item) => [item.id, item] as const))
		)
	);
	// Remounts the rendered options whenever the hit list or order changes, so Autocomplete's
	// virtual-focus order stays aligned with DOM order and auto-highlights the new top hit.
	const resultKey = $derived(
		groups.flatMap((group) => group.items.map((item) => item.id)).join('|')
	);

	// Load the index as soon as the dialog opens, and reset the query once it closes.
	$effect(() => {
		if (open) {
			untrack(() => ensureIndex());
			returnTo ??= document.activeElement as HTMLElement | null;
		} else {
			untrack(() => {
				if (query) query = '';
			});
			if (returnTo && !navigating) {
				const target = returnTo;
				setTimeout(() => target.isConnected && target.focus());
			}
			returnTo = null;
			navigating = false;
		}
	});

	// Keep DOM focus on the search input as the dialog enters and drops `inert`.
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

	// Return the results list to the top whenever the query produces a new result set.
	$effect(() => {
		void resultKey;
		const list = panel?.querySelector<HTMLElement>('[role="listbox"]');
		if (list && list.scrollTop !== 0) list.scrollTop = 0;
	});

	function onKeydown(event: KeyboardEvent) {
		if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
		// The Command Palette page demonstrates its own Ctrl+K shortcut; yield when search is closed.
		if (!open && page.url.pathname.replace(/\/$/, '') === '/docs/components/command-palette') {
			return;
		}
		event.preventDefault();
		if (open) event.stopImmediatePropagation();
		open = !open;
	}

	function select(selection: Set<string | number>) {
		const id = [...selection][0];
		if (typeof id !== 'string') return;
		const hit = hitsById.get(id);
		if (!hit) return;

		navigating = true;
		open = false;
		query = '';

		const [path, hash] = hit.href.split('#');
		const base = resolve(path as '/docs/installation');
		const destination = hash ? `${base}#${hash}` : base;
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- `base` comes from `resolve()`, with an optional `#hash` appended.
		void goto(destination).then(() => {
			if (hash) {
				document.getElementById(decodeURIComponent(hash))?.scrollIntoView();
			}
		});
	}
</script>

<svelte:window onkeydown={onKeydown} />

<DialogPrimitive.Root bind:open>
	<DialogPrimitive.Trigger
		aria-label="Search documentation"
		onpointerenter={ensureIndex}
		onfocus={ensureIndex}
		class={buttonVariants({
			variant: 'ghost',
			size: 'default',
			class: 'max-sm:size-6.5 max-sm:px-0 sm:gap-1.5 sm:pe-1'
		})}
	>
		<Search class="sm:hidden" aria-hidden="true" />
		<span class="hidden sm:inline">Search</span>
		<Kbd.Root variant="outline" class="hidden sm:inline-flex" aria-hidden="true"
			>{shortcut}</Kbd.Root
		>
	</DialogPrimitive.Trigger>

	<DialogPrimitive.Portal>
		<DialogPrimitive.Overlay
			class="data-entering:animate-in data-entering:fade-in-0 data-entering:animation-duration-[100ms] data-exiting:animate-out data-exiting:fade-out-0 data-exiting:animation-duration-[100ms] fixed inset-0 bg-black/25"
		/>
		<DialogPrimitive.Content
			class="bg-overlay text-body text-ink data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95 data-entering:animation-duration-[100ms] data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95 data-exiting:animation-duration-[100ms] mt-[12vh] flex max-h-[min(26rem,70vh)] w-[36rem] max-w-[92vw] flex-col self-start overflow-hidden rounded-xl shadow-xl outline-hidden"
		>
			<DialogPrimitive.Title class="sr-only">Search documentation</DialogPrimitive.Title>
			<div class="contents" bind:this={panel}>
				<AutocompletePrimitive.Root
					id="docs-search"
					filter={null}
					bind:inputValue={query}
					class="flex min-h-0 flex-1 flex-col"
				>
					<label
						class="border-line bg-surface-muted flex h-10 shrink-0 cursor-text items-center gap-2 border-b px-3"
					>
						<Search class="text-ink-subtle size-4 shrink-0" aria-hidden="true" />
						<AutocompletePrimitive.Input
							aria-label="Search documentation"
							placeholder="Search documentation…"
							class="text-ink placeholder:text-ink-subtle text-body h-full min-w-0 flex-1 bg-transparent outline-hidden"
						/>
					</label>

					<AutocompletePrimitive.List
						aria-label="Search results"
						selectionMode="single"
						selectionBehavior="replace"
						value={EMPTY_SELECTION}
						controlledValue
						onChange={select}
						class="pane-scrollbar min-h-0 flex-1 overflow-y-auto p-1.5 outline-hidden"
					>
						{#key resultKey}
							{#each groups as group (group.kind)}
								<div
									role="group"
									aria-labelledby="docs-search-group-{group.kind}"
									class="not-first:mt-1"
								>
									<div
										id="docs-search-group-{group.kind}"
										class="text-small text-ink-muted px-2.5 pt-2 pb-1"
									>
										{group.label}
									</div>
									<div class="flex flex-col gap-0.5 ps-4">
										{#each group.items as item (item.id)}
											<AutocompletePrimitive.Item
												id={item.id}
												textValue={item.parent ? `${item.parent} ${item.title}` : item.title}
												class="text-body text-ink-muted transition-ink data-hovered:bg-hover data-hovered:text-ink data-focused:bg-hover data-focused:text-ink flex cursor-default items-center gap-1 rounded-lg px-2.5 py-1.5 outline-hidden select-none"
											>
												{#if item.parent}
													<span class="text-ink-muted shrink-0">{item.parent}</span>
													<ChevronRight
														class="text-ink-subtle size-3.5 shrink-0"
														aria-hidden="true"
													/>
												{/if}
												<span class="text-ink min-w-0 truncate">{item.title}</span>
											</AutocompletePrimitive.Item>
										{/each}
									</div>
								</div>
							{/each}
						{/key}
						<AutocompletePrimitive.Empty class="text-body text-ink-muted px-3 py-10 text-center">
							{#if !trimmed}
								Write to search the components and the guides.
							{:else if loading}
								Searching…
							{:else if failed}
								Could not load the search index.
							{:else}
								No results for &ldquo;{trimmed}&rdquo;
							{/if}
						</AutocompletePrimitive.Empty>
					</AutocompletePrimitive.List>

					<AutocompletePrimitive.Status />
				</AutocompletePrimitive.Root>

				<div
					class="border-line bg-surface-muted text-small text-ink-muted flex shrink-0 items-center gap-4 border-t p-2"
					aria-hidden="true"
				>
					<span class="flex items-center gap-1.5"><Kbd.Root keys={['↵']} />Go to page</span>
					<span class="flex items-center gap-1.5"><Kbd.Root keys={['↑↓']} />Move</span>
				</div>
			</div>
		</DialogPrimitive.Content>
	</DialogPrimitive.Portal>
</DialogPrimitive.Root>
