<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import * as Drawer from '@registry/ui/drawer';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import { page } from '$app/state';
	import type { NavGroup } from '$lib/nav';
	import * as Button from '@registry/ui/button';
	import ThemeFlags from '$lib/components/theme-flags.svelte';
	import ThemeToggle from '$lib/components/theme-toggle.svelte';
	import { underFloats } from './drawer-floats';
	import Github from './github.svelte';
	import Sidebar from './sidebar.svelte';

	let { nav }: { nav: NavGroup[] } = $props();

	let open = $state(false);

	// The drawer is for going somewhere: it closes once the page has changed, back and forward too.
	$effect(() => {
		void page.url.pathname;
		open = false;
	});
</script>

<Drawer.Root bind:open side="left">
	<Drawer.Trigger
		class={buttonVariants({ variant: 'ghost', size: 'icon', class: 'md:hidden' })}
		aria-label="Open the navigation"
	>
		<MenuIcon />
	</Drawer.Trigger>
	<Drawer.Content side="left" size="sm">
		<!-- The title and the foot float over the list, which runs under them to the panel's own edges
		     and blurs away there. -->
		<Drawer.Header class="pointer-events-none absolute inset-x-0 top-0 z-10" data-floats="top">
			<Drawer.Title>Navigation</Drawer.Title>
		</Drawer.Header>
		<Drawer.Body
			class="touch:gap-0 touch:pb-0 isolate min-h-0 flex-1 scroll-pt-[calc(var(--float-top)+1.5rem)] scroll-pb-[calc(var(--float-bottom)+1.5rem)] gap-0 overflow-y-auto p-0 [--scroll-edge-clear-bottom:var(--float-bottom,0px)] [--scroll-edge-clear-top:var(--float-top,0px)] [--scroll-edge-size:1.5rem]"
			{@attach underFloats}
		>
			<ScrollEdge.Root wash="overlay" size="calc(var(--float-top) * 1.4)" />
			<!-- The groups' names start on the title's line. -->
			<div
				class="shrink-0 px-[calc(var(--overlay-px,0.75rem)-0.75rem)] pt-(--float-top) pb-(--float-bottom)"
			>
				<Sidebar {nav} />
			</div>
			<ScrollEdge.Root
				side="bottom"
				wash="overlay"
				size="calc(var(--float-bottom) * 1.4)"
				class="mt-auto"
			/>
		</Drawer.Body>
		<!-- What the header has no room for on a phone: the theme, the repository and the ui kit.
		     At the foot of the drawer, a thumb reaches it; as far in on every side, so the corners
		     nest, and its words on the title's line. -->
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<div
			class="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center gap-1 p-2 *:pointer-events-auto"
			data-floats="bottom"
		>
			<Button.Root href="https://ui.human-kit.com" variant="ghost" size="sm">
				@human-kit/ui
			</Button.Root>
			<Button.Root
				href="https://github.com/human-kit/design"
				target="_blank"
				rel="noreferrer"
				aria-label="The repository on GitHub"
				variant="ghost"
				size="icon"
				class="ms-auto"
			>
				<Github />
			</Button.Root>
			<ThemeFlags />
			<ThemeToggle />
		</div>
	</Drawer.Content>
</Drawer.Root>
