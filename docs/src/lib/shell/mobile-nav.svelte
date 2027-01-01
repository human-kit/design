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
		<Drawer.Header>
			<Drawer.Title>Navigation</Drawer.Title>
		</Drawer.Header>
		<Drawer.Body
			class="touch:gap-0 touch:pb-0 min-h-0 flex-1 gap-0 overflow-y-auto p-0 [--scroll-edge-size:2.5rem]"
		>
			<ScrollEdge.Root wash="overlay" />
			<Sidebar {nav} />
			<ScrollEdge.Root side="bottom" wash="overlay" />
		</Drawer.Body>
		<!-- What the header has no room for on a phone: the theme, the repository and the ui kit.
		     At the foot of the drawer, a thumb reaches it; a panel's room in, so the corners nest. -->
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<div class="flex shrink-0 items-center gap-1 p-[var(--panel-pad,0.25rem)]">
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
