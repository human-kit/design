<!--
	A sheet to go through the kit piece by piece, not a page of the docs: every component, each look
	beside the others and its states under it, with the theme, the density, the theme flags and the
	ground under the pieces chosen at the head.

	One component at a time, the one the hash names (`#button`): the whole sheet is more than ten
	thousand elements, which a phone cannot scroll. `?all` draws it whole, for the tests.
-->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { buttonVariants } from '@registry/ui/button';
	import * as Toggle from '@registry/ui/toggle';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import { groups, titleOf } from '$lib/lab/surfaces';
	import { setShown } from '$lib/lab/surfaces/shown';
	import { themeFlags, writeScope, readScope } from '$lib/theme-flags';

	const sheets = {
		actions: () => import('$lib/lab/surfaces/actions.svelte'),
		fields: () => import('$lib/lab/surfaces/fields.svelte'),
		pickers: () => import('$lib/lab/surfaces/pickers.svelte'),
		choices: () => import('$lib/lab/surfaces/choices.svelte'),
		navigation: () => import('$lib/lab/surfaces/navigation.svelte'),
		lists: () => import('$lib/lab/surfaces/lists.svelte'),
		panels: () => import('$lib/lab/surfaces/panels.svelte')
	};
	const pieces: string[] = groups.flatMap((group) => [...group.pieces]);

	let shown = $state('');
	setShown(() => shown);
	const drawn = $derived(
		groups.filter((group) => shown === 'all' || group.pieces.some((piece) => piece === shown))
	);
	const at = $derived(pieces.indexOf(shown));

	async function readHash() {
		const id = location.hash.slice(1);
		shown = pieces.includes(id) ? id : '';
		await tick();
		scrollTo(0, 0);
	}

	let theme = $state('light');
	let density = $state('compact');
	let ground = $state('canvas');
	let flags = $state<Record<string, boolean>>({});
	let hydrated = $state(false);

	// The server knows none of these: they are read off the page and the device once it is there.
	onMount(() => {
		const html = document.documentElement;
		theme = html.classList.contains('dark') ? 'dark' : 'light';
		density = matchMedia('(pointer: coarse)').matches ? 'touch' : 'compact';
		flags = Object.fromEntries(themeFlags.map((flag) => [flag.name, readScope(flag) !== 'off']));
		if (new URLSearchParams(location.search).has('all')) shown = 'all';
		else readHash();
		hydrated = true;
		// A forced density is the sheet's own: the pages of the docs take the device's.
		return () => html.removeAttribute('data-density');
	});

	function pickTheme(next: string) {
		theme = next;
		document.documentElement.classList.toggle('dark', next === 'dark');
		try {
			localStorage.setItem('theme', next);
		} catch {
			// A blocked storage keeps the theme for this page only.
		}
	}

	function pickDensity(next: string) {
		density = next;
		// On <html>, so the panels that open at the end of the body take it too.
		document.documentElement.dataset.density = next;
	}
</script>

<svelte:window onhashchange={() => shown !== 'all' && readHash()} />

<svelte:head>
	<title>Surfaces · lab</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet choice(
	label: string,
	value: string,
	pick: (next: string) => void,
	options: [string, string][]
)}
	<ToggleGroup.Root
		variant="segment"
		size="sm"
		selectionMode="single"
		disallowEmptySelection
		aria-label={label}
		value={[value]}
		onChange={(next) => next[0] && pick(String(next[0]))}
	>
		{#each options as [id, name] (id)}
			<ToggleGroup.Item value={id}>{name}</ToggleGroup.Item>
		{/each}
	</ToggleGroup.Root>
{/snippet}

<div
	class="bg-canvas text-ink text-body min-h-screen"
	data-ground={ground}
	data-hydrated-sheet={hydrated || undefined}
>
	<header class="bg-overlay glass sticky top-0 z-40 shadow-sm">
		<!-- One row that scrolls sideways on a phone: wrapped, it took a sixth of the screen. -->
		<div
			class="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-3 py-2 *:shrink-0 sm:flex-wrap"
		>
			{@render choice('Theme', theme, pickTheme, [
				['light', 'Light'],
				['dark', 'Dark']
			])}
			{@render choice('Density', density, pickDensity, [
				['compact', 'Mouse'],
				['touch', 'Touch']
			])}
			{@render choice('Ground', ground, (next) => (ground = next), [
				['canvas', 'Canvas'],
				['card', 'Card'],
				['grey', 'Grey'],
				['panel', 'Panel']
			])}
			{#each themeFlags as flag (flag.name)}
				<Toggle.Root
					size="sm"
					variant="outline"
					selected={flags[flag.name] ?? false}
					onChange={(on) => {
						flags[flag.name] = on;
						writeScope(flag, on ? 'always' : 'off');
					}}
				>
					{flag.on}
				</Toggle.Root>
			{/each}
		</div>
	</header>

	<main id="main" class="mx-auto flex max-w-7xl flex-col gap-10 px-3 py-6">
		{#if at === -1}
			<nav aria-label="Components" class="flex flex-col gap-6">
				<h1 class="text-title font-medium">Surfaces</h1>
				{#each groups as group (group.id)}
					<div class="flex flex-col gap-2">
						<h2 class="text-ink-muted font-medium">{group.title}</h2>
						<p class="flex flex-wrap gap-2">
							{#each group.pieces as piece (piece)}
								<a class={buttonVariants({ variant: 'outline' })} href="#{piece}"
									>{titleOf(piece)}</a
								>
							{/each}
						</p>
					</div>
				{/each}
			</nav>
		{:else}
			<nav aria-label="Components" class="flex items-center gap-2">
				<a class={buttonVariants({ variant: 'outline' })} href="#index">All components</a>
				<a
					class={buttonVariants({ variant: 'ghost', class: 'ms-auto' })}
					href="#{pieces.at(at - 1)}"
				>
					Previous
				</a>
				<a class={buttonVariants({ variant: 'ghost' })} href="#{pieces[(at + 1) % pieces.length]}">
					Next
				</a>
			</nav>
		{/if}

		{#each drawn as group (group.id)}
			{#await sheets[group.id]() then { default: Sheet }}
				<div class="flex min-w-0 flex-col gap-8"><Sheet /></div>
			{/await}
		{/each}
	</main>
</div>
