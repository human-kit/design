<!--
	The panels on a phone: the kit's drawer from the bottom, drilled into as a list on a phone is.
	It opens on the panel of the name that was tapped; Back leads to the list of all the names.
-->
<script lang="ts">
	import { NavigationMenu as NavigationMenuPrimitive } from '@human-kit/ui/navigation-menu';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { density } from '@registry/lib/density';
	import { useLabels } from '@registry/lib/labels';
	import { sheetActionVariants, sheetBarVariants } from '@registry/lib/sheet-bar';
	import { cn } from '@registry/lib/utils';
	import * as Drawer from '@registry/ui/drawer';

	type Props = {
		open: boolean;
		onClose: () => void;
		/** The navigation menu, which the names are read from. */
		root: HTMLElement | null;
		/** The words of the list of all the names, and of the way back to it. */
		title: string;
		viewportClass: string;
	};

	let { open, onClose, root, title, viewportClass }: Props = $props();

	const labels = useLabels();
	const bar = sheetBarVariants();

	type Entry = { element: HTMLElement; name: string; opens: boolean };
	let entries = $state.raw<Entry[]>([]);
	let level = $state<'list' | 'panel'>('panel');
	let panelTitle = $state('');

	const names = () =>
		Array.from(
			root?.querySelectorAll<HTMLElement>(
				':scope > [data-navigation-menu-list] > [data-navigation-menu-item] > :is([data-navigation-menu-trigger], a[data-navigation-menu-link])'
			) ?? []
		).map((element) => ({
			element,
			name: element.textContent?.trim() ?? '',
			opens: element.matches('button')
		}));

	$effect(() => {
		if (!open) return;
		const found = names();
		entries = found;
		level = 'panel';
		panelTitle =
			found.find((entry) => entry.element.getAttribute('aria-expanded') === 'true')?.name ?? '';
	});

	function choose(entry: Entry) {
		// A second press on the open name would close it.
		if (entry.element.getAttribute('aria-expanded') !== 'true') entry.element.click();
		if (!entry.opens) return;
		panelTitle = entry.name;
		level = 'panel';
	}

	// The sheet is as tall as the page in view, and moves to it on the spring.
	let height = $state<number>();
	let list = $state<HTMLElement>();
	let panel = $state<HTMLElement>();
	$effect(() => {
		const page = level === 'list' ? list : panel;
		if (!page) return;
		const measure = () => {
			if (page.offsetHeight) height = page.offsetHeight;
		};
		const sized = new ResizeObserver(measure);
		sized.observe(page);
		return () => sized.disconnect();
	});

	const page =
		'col-start-1 row-start-1 self-start transition-[translate,opacity,visibility] duration-(--duration-spring-default) ease-spring-default motion-reduce:transition-opacity';
</script>

<DrawerPrimitive.Root
	side="bottom"
	{open}
	controlledOpen
	onOpenChange={(next) => {
		if (!next) onClose();
	}}
>
	<Drawer.Content
		side="bottom"
		size="sm"
		showCloseButton={false}
		aria-label={level === 'list' ? title : panelTitle}
		data-presentation="sheet"
	>
		<div class={bar.root({ class: 'pb-1.5' })}>
			<div class={bar.start()}>
				{#if level === 'panel'}
					<button
						type="button"
						class={sheetActionVariants({
							tone: 'cancel',
							class: 'gap-0.5 pl-0.5 [&_svg]:size-[var(--icon-size,1rem)]'
						})}
						onclick={() => (level = 'list')}
					>
						<ChevronLeft aria-hidden="true" />
						{title}
					</button>
				{/if}
			</div>
			<div class={bar.title({ class: cn(density.text.title, density.weight.title) })}>
				{level === 'list' ? title : panelTitle}
			</div>
			<div class={bar.end()}>
				<button type="button" class={sheetActionVariants({ tone: 'confirm' })} onclick={onClose}>
					{labels.done}
				</button>
			</div>
		</div>
		<div
			class="ease-spring-default grid min-h-0 shrink overflow-x-clip overflow-y-auto overscroll-contain transition-[height] duration-(--duration-spring-default) motion-reduce:transition-none"
			style:height={height ? `${height}px` : undefined}
		>
			<ul
				bind:this={list}
				class={cn(
					page,
					'flex flex-col px-2 pb-2',
					level !== 'list' && 'invisible -translate-x-1/3 opacity-0'
				)}
				inert={level !== 'list'}
			>
				{#each entries as entry (entry.element)}
					<li class="border-line not-first:border-t">
						<button
							type="button"
							class={cn(
								'active:bg-hover flex w-full items-center justify-between gap-3 px-2 text-left',
								density.section,
								density.text.row,
								density.rowRadius
							)}
							onclick={() => choose(entry)}
						>
							{entry.name}
							{#if entry.opens}
								<ChevronRight class="text-ink-subtle size-4" aria-hidden="true" />
							{/if}
						</button>
					</li>
				{/each}
			</ul>
			<div
				bind:this={panel}
				class={cn(page, level !== 'panel' && 'invisible translate-x-full opacity-0')}
				inert={level !== 'panel'}
			>
				<NavigationMenuPrimitive.Viewport class={viewportClass} />
			</div>
		</div>
	</Drawer.Content>
</DrawerPrimitive.Root>
