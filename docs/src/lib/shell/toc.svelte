<script lang="ts">
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import { pad } from '$lib/nav';
	import { browser } from '$app/environment';
	import { getHeadings, type Heading } from './headings.svelte';
	import { Indicator } from './indicator.svelte';
	import { activeHeading, headingTracker, markOutlineScript, TOC_SELECTOR } from './toc-active';

	let { showLabel = true }: { showLabel?: boolean } = $props();

	// The page's headings, as they rendered: on the server too, so the outline is in the first
	// paint and does not appear after it.
	const source = getHeadings();

	// In the browser the outline reads the pane itself. The list that the headings register lost
	// entries on a move between two components, where some headings are kept and others replaced,
	// and the outline came up short or empty. The pane is what the reader sees, thus it is right.
	let read = $state.raw<Heading[] | null>(null);
	const headings = $derived(read ?? source?.list ?? []);

	$effect(() => {
		const pane = document.getElementById('main-scroll');
		if (!pane) return;
		const collect = () => {
			const next: Heading[] = [...pane.querySelectorAll<HTMLElement>(TOC_SELECTOR)].map((el) => ({
				id: el.id,
				text: el.textContent?.trim() ?? '',
				depth: el.tagName === 'H3' ? 3 : 2
			}));
			// The demos change the pane all the time. Only a new outline redraws the list.
			if (JSON.stringify(next) !== JSON.stringify(untrack(() => read))) read = next;
		};
		collect();
		// A new page, a demo that loads late or an edit in the dev server: the outline follows.
		let frame = 0;
		const observer = new MutationObserver(() => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(collect);
		});
		observer.observe(pane, { childList: true, subtree: true });
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
		};
	});

	// The heading scrolled to. Null at the top, where "(Top)" is the current item. In the browser
	// it starts where the page's inline script marked it, so hydration repaints nothing.
	let active = $state<string | null>(browser ? activeHeading(TOC_SELECTOR) : null);

	$effect(() => {
		// Again on every page and every followed link: the new page has rendered by then.
		void page.url.pathname;
		void page.url.hash;

		const pane = document.getElementById('main-scroll');
		// Read once a frame: a wheel fires several scroll events per frame.
		let frame = 0;
		const schedule = () => {
			if (frame) return;
			frame = requestAnimationFrame(() => {
				frame = 0;
				update();
			});
		};
		const tracker = pane ? headingTracker(pane, TOC_SELECTOR, schedule) : null;
		const update = () => (active = tracker ? tracker.current() : activeHeading(TOC_SELECTOR));
		update();
		// While the pane scrolls the current link changes without fading its colour: each frame of
		// a fade repainted the page, and a long page in a scroll goes through many links. A
		// pointer on a link still fades it.
		let settle = 0;
		const scroll = () => {
			if (!settle) list?.setAttribute('data-scrolling', '');
			clearTimeout(settle);
			settle = window.setTimeout(() => {
				settle = 0;
				list?.removeAttribute('data-scrolling');
			}, 200);
			schedule();
		};
		const scroller = pane ?? window;
		scroller.addEventListener('scroll', scroll, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(settle);
			tracker?.destroy();
			list?.removeAttribute('data-scrolling');
			scroller.removeEventListener('scroll', scroll);
			window.removeEventListener('resize', schedule);
		};
	});

	// Each section is numbered as its heading is in the pane: 01, 02, and 03.1 for a part of 03.
	const numbered = $derived.by(() => {
		let h2 = 0;
		let h3 = 0;
		return headings.map((heading) => {
			if (heading.depth === 2) {
				h2 += 1;
				h3 = 0;
				return { ...heading, number: pad(h2) };
			}
			h3 += 1;
			return { ...heading, number: `${pad(h2)}.${h3}` };
		});
	});

	// The bar in the gutter slides from the section you left to the one you reached.
	const indicator = new Indicator('[data-active]');
	let list = $state<HTMLElement | null>(null);
	$effect(() => (list ? indicator.attach(list) : undefined));

	// The section being read: its title in full ink and medium weight, beside the bar. Until the
	// bar has measured, the current link draws its own, thus the server's paint marks it already.
	// Keyed on `data-active` alone, so the inline script moves the mark by moving the attribute.
	const itemClass = $derived(
		`group/toc relative text-ink-muted hover:text-ink data-active:text-ink data-active:font-medium ${indicator.settled ? '' : 'data-active:before:bg-ink data-active:before:absolute data-active:before:inset-y-1 data-active:before:-left-2 data-active:before:w-0.5 data-active:before:rounded-full'}`
	);
</script>

{#if headings.length > 0}
	<!-- Hidden on the server's paint until its inline script has marked it, below. Without
	     scripts nothing would clear it: then it shows as the server drew it. -->
	<nav
		aria-label="On this page"
		data-pending={!browser || undefined}
		class="text-body px-2 py-6 [@media(scripting:enabled)]:data-pending:invisible"
	>
		{#if showLabel}
			<p class="text-ink">On this page</p>
		{/if}
		<!-- The titles start on one line, the numbers end on another, at the right edge; a part of
		     a section steps in under its title. -->
		<ul class="relative mt-3 flex flex-col gap-1.5" bind:this={list}>
			<!-- Inset as the link's own bar, so the hand-off from one to the other does not jump. -->
			<span
				aria-hidden="true"
				class="pointer-events-none absolute top-0 -left-2 py-1 {indicator.settled
					? 'transition-[transform,height] duration-250 ease-(--ease-move) motion-reduce:transition-none'
					: ''}"
				style={indicator.style}
			>
				<span class="bg-ink block h-full w-0.5 rounded-full"></span>
			</span>
			<!-- No element has this id: the pane finds no target and goes back to the top. -->
			<li>
				<a
					href="#top"
					data-active={active === null || undefined}
					class="block py-0.5 transition-colors in-data-scrolling:transition-none {itemClass}"
				>
					(Top)
				</a>
			</li>
			{#each numbered as heading (heading.id)}
				{@const on = active === heading.id}
				<li>
					<a
						href="#{heading.id}"
						data-active={on || undefined}
						class="flex gap-3 py-0.5 transition-colors in-data-scrolling:transition-none {heading.depth ===
						3
							? 'ps-3'
							: ''} {itemClass}"
					>
						<span class="min-w-0 flex-1">{heading.text}</span>
						<span
							aria-hidden="true"
							class="text-ink-subtle group-data-active/toc:text-ink flex h-5 shrink-0 items-center font-mono text-[0.625rem] leading-none tabular-nums"
							>{heading.number}</span
						>
					</a>
				</li>
			{/each}
		</ul>
	</nav>
	<!-- Runs while the prerendered page is parsed, before the first paint: a reload lands on its
	     section already marked. The client's build of the function prints differently, and the
	     server's copy is the one that ran. -->
	<!-- eslint-disable svelte/no-unused-svelte-ignore, svelte/no-at-html-tags -- the ignore is read at runtime; the script is our own -->
	<!-- svelte-ignore hydration_html_changed -->
	{@html markOutlineScript()}
	<!-- eslint-enable svelte/no-unused-svelte-ignore, svelte/no-at-html-tags -->
{/if}
