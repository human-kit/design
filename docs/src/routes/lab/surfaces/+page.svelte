<!--
	A sheet to go through the kit piece by piece, not a page of the docs: every component, each look
	beside the others and its states under it, with the theme, the density, the theme flags and the
	ground under the pieces chosen at the head.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Toggle from '@registry/ui/toggle';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import { groups, titleOf } from '$lib/lab/surfaces';
	import Actions from '$lib/lab/surfaces/actions.svelte';
	import Choices from '$lib/lab/surfaces/choices.svelte';
	import Fields from '$lib/lab/surfaces/fields.svelte';
	import Lists from '$lib/lab/surfaces/lists.svelte';
	import Navigation from '$lib/lab/surfaces/navigation.svelte';
	import Panels from '$lib/lab/surfaces/panels.svelte';
	import Pickers from '$lib/lab/surfaces/pickers.svelte';
	import { themeFlags, writeScope, readScope } from '$lib/theme-flags';

	const sheets = {
		actions: Actions,
		fields: Fields,
		pickers: Pickers,
		choices: Choices,
		navigation: Navigation,
		lists: Lists,
		panels: Panels
	};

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
		<nav aria-label="Components" class="flex flex-col gap-2">
			<h1 class="text-title font-medium">Surfaces</h1>
			{#each groups as group (group.id)}
				<p class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
					<a class="text-ink font-medium" href="#group-{group.id}">{group.title}</a>
					{#each group.pieces as piece (piece)}
						<a class="text-small text-ink-muted hover:text-ink" href="#{piece}">{titleOf(piece)}</a>
					{/each}
				</p>
			{/each}
		</nav>

		{#each groups as group (group.id)}
			{@const Sheet = sheets[group.id]}
			<div id="group-{group.id}" class="flex min-w-0 scroll-mt-16 flex-col gap-8">
				<h2 class="border-line border-b pb-1 text-xl font-medium">{group.title}</h2>
				<Sheet />
			</div>
		{/each}
	</main>
</div>
