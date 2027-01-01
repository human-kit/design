<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import * as Drawer from '@registry/ui/drawer';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import ListIcon from '@lucide/svelte/icons/list';
	import { page } from '$app/state';
	import { underFloats } from './drawer-floats';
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
		<!-- The title floats over the list, which runs under it to the panel's own edge and blurs away
		     there. -->
		<Drawer.Header class="pointer-events-none absolute inset-x-0 top-0 z-10" data-floats="top">
			<Drawer.Title>On this page</Drawer.Title>
		</Drawer.Header>
		<!-- Its links scroll the pane instead of changing the page, thus a click on one closes it. -->
		<Drawer.Body
			class="touch:gap-0 touch:pb-0 isolate min-h-0 flex-1 scroll-pt-[calc(var(--float-top)+1.5rem)] scroll-pb-10 gap-0 overflow-y-auto p-0 [--scroll-edge-clear-top:var(--float-top,0px)] [--scroll-edge-size:1.5rem]"
			onclick={(event: MouseEvent) => {
				if ((event.target as HTMLElement).closest('a')) open = false;
			}}
			{@attach underFloats}
		>
			<ScrollEdge.Root wash="overlay" size="calc(var(--float-top) * 1.4)" />
			<!-- The titles start on the title's line, and the bar of the current one stands clear of
			     the panel's edge. -->
			<div class="shrink-0 px-[calc(var(--overlay-px,0.75rem)-0.5rem)] pt-(--float-top)">
				<Toc showLabel={false} />
			</div>
			<ScrollEdge.Root side="bottom" wash="overlay" size="2.5rem" class="mt-auto" />
		</Drawer.Body>
	</Drawer.Content>
</Drawer.Root>
