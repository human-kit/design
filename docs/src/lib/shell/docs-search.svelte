<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as CommandPalette from '@registry/ui/command-palette';
	import * as Kbd from '@registry/ui/kbd';
	import Search from '@lucide/svelte/icons/search';
	import { onMount, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { loadSearchIndex, searchIndex, type Prepared, type SearchRecord } from './search';

	let open = $state(false);
	let query = $state('');
	let shortcut = $state('Ctrl K');
	let entries = $state.raw<Prepared[] | null>(null);
	let loading = $state(false);
	let failed = $state(false);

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
	// The index ranks the hits, thus the palette lists them as they come.
	const hits = $derived(
		(trimmed && entries ? searchIndex(entries, trimmed) : []).flatMap((group) =>
			group.items.map((item) => ({
				id: item.id,
				label: item.title,
				description: item.parent,
				group: group.label,
				onSelect: () => visit(item)
			}))
		)
	);
	const emptyText = $derived(
		!trimmed
			? 'Write to search the components and the guides.'
			: failed
				? 'Could not load the search index.'
				: `No results for “${trimmed}”`
	);

	// Load the index as soon as the palette opens.
	$effect(() => {
		if (open) untrack(() => ensureIndex());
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

	function visit(hit: SearchRecord) {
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

<Button.Root
	variant="ghost"
	aria-label="Search documentation"
	aria-haspopup="dialog"
	aria-expanded={open}
	onpointerenter={ensureIndex}
	onfocus={ensureIndex}
	onclick={() => (open = true)}
	class="max-sm:aspect-square max-sm:px-0 sm:gap-1.5 sm:pe-1"
>
	<Search class="sm:hidden" aria-hidden="true" />
	<span class="hidden sm:inline">Search</span>
	<Kbd.Root variant="outline" class="hidden sm:inline-flex" aria-hidden="true">{shortcut}</Kbd.Root>
</Button.Root>

<CommandPalette.Root
	bind:open
	bind:query
	items={hits}
	filter={false}
	hotkey={false}
	loading={loading && Boolean(trimmed)}
	label="Search documentation"
	placeholder="Search documentation…"
	{emptyText}
	hintLabels={{ open: 'Go to page', move: 'Move', close: 'Close' }}
/>
