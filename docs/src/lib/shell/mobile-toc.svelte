<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import * as Drawer from '@registry/ui/drawer';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import ListIcon from '@lucide/svelte/icons/list';
	import { page } from '$app/state';
	import Toc from './toc.svelte';

	let open = $state(false);

	$effect(() => {
		void page.url.pathname;
		open = false;
	});
</script>

<!-- From the right, as the rail it stands in for, and mirroring the navigation drawer. -->
<Drawer.Root bind:open side="right">
	<Drawer.Trigger
		class={buttonVariants({ variant: 'ghost', size: 'icon', class: 'xl:hidden' })}
		aria-label="On this page"
	>
		<ListIcon />
	</Drawer.Trigger>
	<Drawer.Content side="right" size="sm">
		<Drawer.Header>
			<Drawer.Title>On this page</Drawer.Title>
		</Drawer.Header>
		<!-- Its links scroll the pane instead of changing the page, thus a click on one closes it. -->
		<Drawer.Body
			class="touch:gap-0 touch:pb-0 min-h-0 flex-1 gap-0 overflow-y-auto p-0"
			onclick={(event: MouseEvent) => {
				if ((event.target as HTMLElement).closest('a')) open = false;
			}}
		>
			<ScrollEdge.Root wash="overlay" />
			<Toc showLabel={false} />
			<ScrollEdge.Root side="bottom" wash="overlay" />
		</Drawer.Body>
	</Drawer.Content>
</Drawer.Root>
