<script lang="ts">
	import * as Button from '@registry/ui/button';
	import { resolve } from '$app/paths';
	import Logo from '$lib/components/logo.svelte';
	import ThemeFlags from '$lib/components/theme-flags.svelte';
	import ThemeToggle from '$lib/components/theme-toggle.svelte';
	import { nav } from '$lib/nav';
	import DocsSearch from './docs-search.svelte';
	import Github from './github.svelte';
	import MobileNav from './mobile-nav.svelte';
	import MobileToc from './mobile-toc.svelte';

	/** In the docs frame it also opens the two rails, as drawers, where they do not fit. */
	let { docs = false }: { docs?: boolean } = $props();

	const repository = 'https://github.com/human-kit/design';
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
<!-- In the docs it floats over the rails, which run under it: above their edges, and the pointer
     goes through its empty room to them. -->
<header
	class="relative mx-auto flex h-(--docs-header,1.75rem) w-full max-w-(--frame-max) items-center gap-1 px-3 pe-1.5 sm:gap-2 {docs
		? 'pointer-events-none z-20 *:pointer-events-auto'
		: ''}"
>
	{#if docs}
		<div class="-ms-1.5 flex items-center md:hidden">
			<MobileNav {nav} />
		</div>
	{/if}

	<!-- Centred on the row below `md`, where the two buttons either side are not the same
	     weight and flexbox would set it off-centre. -->
	<a
		href={resolve('/')}
		class="text-ink focus-visible:shadow-focus flex items-center rounded-sm outline-hidden {docs
			? 'absolute top-0 bottom-0 left-1/2 -translate-x-1/2 md:static md:translate-x-0'
			: ''}"
	>
		<Logo class="h-6 w-auto" />
		<span class="sr-only">human-kit design</span>
	</a>

	<div class="ms-auto flex items-center gap-1">
		<div class="flex items-center md:absolute md:top-0 md:bottom-0 md:left-1/2 md:-translate-x-1/2">
			<DocsSearch />
		</div>
		{#if docs}<MobileToc />{/if}
		<!-- Below `md` the docs header has room for the logo and the icon buttons only. -->
		<div class="items-center gap-1 {docs ? 'hidden md:flex' : 'flex'}">
			<!-- A phone has no room for it beside the buttons; the landing links to it further down. -->
			<Button.Root
				href="https://ui.human-kit.com"
				variant="ghost"
				size="sm"
				class="hidden sm:inline-flex"
			>
				@human-kit/ui
			</Button.Root>
			<Button.Root
				href={repository}
				target="_blank"
				rel="noreferrer"
				aria-label="The repository on GitHub"
				variant="ghost"
				size="icon"
			>
				<Github />
			</Button.Root>
			<ThemeFlags />
			<ThemeToggle />
		</div>
	</div>
</header>
