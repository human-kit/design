<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import * as Collapsible from '@registry/ui/collapsible';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { pad, type NavGroup } from '$lib/nav';
	import { Indicator } from './indicator.svelte';
	import {
		placeSidebar,
		placeSidebarScript,
		revealCurrent,
		scrollerOf,
		SIDEBAR_SCROLL_KEY
	} from './sidebar-scroll';

	// `remember`: the rail keeps its scroll for the tab and puts it back on a reload. The drawer's
	// copy only brings the current link into view when it opens.
	let { nav, remember = false }: { nav: NavGroup[]; remember?: boolean } = $props();

	// The current link is matched on the route, not on the resolved href: during the prerender
	// that href is relative and would never equal the pathname.
	const current = (href: string) => page.url.pathname.replace(/\/$/, '') === href;

	const indicator = new Indicator('[aria-current=page]');
	let container = $state<HTMLElement | null>(null);
	$effect(() => (container ? indicator.attach(container) : undefined));
	// A new page moves the mark; the links are the same elements, so no mutation says so.
	$effect(() => {
		void page.url.pathname;
		indicator.measure();
	});

	// On mount the scroller is placed at once (a prerendered page did it already, inline; a
	// sidebar mounted by the client has had no such script). A scroller that gets its size later,
	// the drawer as it opens or a rail shown at a wider window, brings the link back into view
	// then; the kept place is only restored the first time.
	$effect(() => {
		const nav = container;
		const scroller = nav && scrollerOf(nav);
		if (!nav || !scroller) return;
		let placed = placeSidebar(nav, remember);
		const resize = new ResizeObserver(() => {
			placed = placeSidebar(nav, remember && !placed) || placed;
		});
		resize.observe(scroller);
		return () => resize.disconnect();
	});
	// After that, a new page brings its link into view only when it is out of it.
	let first = true;
	$effect(() => {
		void page.url.pathname;
		if (!container) return;
		if (!first) revealCurrent(container);
		first = false;
	});
	$effect(() => {
		const scroller = container && remember ? scrollerOf(container) : null;
		if (!scroller) return;
		let frame = 0;
		const keep = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				try {
					sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(Math.round(scroller.scrollTop)));
				} catch {
					// Storage blocked: the reload centres the link instead.
				}
			});
		};
		scroller.addEventListener('scroll', keep, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			scroller.removeEventListener('scroll', keep);
		};
	});
</script>

<nav aria-label="Docs" class="relative isolate flex flex-col gap-4 py-6" bind:this={container}>
	<!-- The current page's mark, under the links. It slides from the last page to this one. -->
	<span
		aria-hidden="true"
		class="bg-hover pointer-events-none absolute top-0 left-0 -z-10 rounded-lg {!indicator.moving
			? ''
			: indicator.glide
				? 'transition-[transform,width,height,opacity] duration-[250ms,250ms,250ms,200ms] ease-[var(--ease-move),var(--ease-move),var(--ease-move),ease-out] motion-reduce:transition-none'
				: 'transition-opacity duration-200 ease-out motion-reduce:transition-none'}"
		style={indicator.style}
	></span>
	{#each nav as group (group.label)}
		<!-- Each section folds on its own and starts open. -->
		<Collapsible.Root defaultOpen>
			<!-- The trigger's own chevron, the last child, points down and turns over; here the
			     group's points at the name while folded and down while open. -->
			<Collapsible.Trigger
				class="group/nav mx-0 h-auto w-full justify-between px-3 font-normal data-hovered:bg-transparent [&>svg:last-child]:hidden"
			>
				{group.label}
				<ChevronDown
					aria-hidden="true"
					class="text-ink-muted size-3.5 shrink-0 -rotate-90 transition-transform duration-200 group-data-open/nav:rotate-0"
				/>
			</Collapsible.Trigger>
			<Collapsible.Panel class="ps-0 pt-0">
				<!-- The links' text lands 1rem in from the group's name, as the outline's does. -->
				<ul class="flex flex-col gap-0.5 py-2 ps-4 pe-0.5">
					{#each group.items as item (item.href)}
						{@const on = current(item.href)}
						<li>
							<a
								href={resolve(item.href as '/docs/installation')}
								aria-current={on ? 'page' : undefined}
								class="text-body text-ink focus-visible:shadow-focus transition-ink flex h-6.5 w-full items-center rounded-lg px-2 outline-hidden {on
									? `font-medium transition-none ${indicator.settled ? '' : 'bg-hover'}`
									: 'hover:bg-hover'}"
							>
								<!-- The page's place in the docs, the number its title is filed under. -->
								<span
									aria-hidden="true"
									class="text-ink-subtle me-3 font-mono text-[0.625rem] leading-none tabular-nums"
									>{pad(item.n)}</span
								>
								<span class="truncate" class:me-2={item.fresh}>{item.title}</span>
								{#if item.fresh}
									<Badge.Root tone="blue" size="sm" dot={false} class="ms-auto shrink-0 self-center"
										>New</Badge.Root
									>
								{/if}
							</a>
						</li>
					{/each}
				</ul>
			</Collapsible.Panel>
		</Collapsible.Root>
	{/each}
</nav>
<!-- Runs while the prerendered page is parsed, before the first paint: the rail opens on the
     current link instead of at the top and jumping to it once the scripts load. The client's
     build of the function prints differently, and the server's copy is the one that ran. -->
<!-- eslint-disable-next-line svelte/no-unused-svelte-ignore -- a runtime warning the compiler does honour; the rule only knows compile-time codes. -->
<!-- svelte-ignore hydration_html_changed -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -- our own script, built from a function and a boolean: no user input. -->
{@html placeSidebarScript(remember)}
