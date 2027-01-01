<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import * as Drawer from '@registry/ui/drawer';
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
		<!-- The groups' names start on the title's line. -->
		<Drawer.Body
			class="touch:gap-0 touch:pb-0 gap-0 px-[calc(var(--overlay-px,0.75rem)-0.75rem)] py-0"
		>
			<Sidebar {nav} />
		</Drawer.Body>
		<!-- What the header has no room for on a phone: the theme, the repository and the ui kit.
		     At the foot of the drawer, a thumb reaches it; as far in on every side, so the corners
		     nest, and its words on the title's line. -->
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<Drawer.Footer
			class="touch:gap-1 touch:p-2 touch:*:flex-none flex-row items-center gap-1 p-2 sm:justify-start"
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
		</Drawer.Footer>
	</Drawer.Content>
</Drawer.Root>
