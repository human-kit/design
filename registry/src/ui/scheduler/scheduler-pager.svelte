<script lang="ts">
	import { getSchedulerShell } from './context';
	import { pageDate, today } from './dates';
	import { pager } from './pager';
	import { springEasing, reducedMotion } from '@registry/lib/motion';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import { tick, untrack, type Snippet } from 'svelte';

	// Around a view: pages it under a finger, and slides it in after an arrow or a tap.
	type Props = {
		/** Whether the view of the root is this part's. */
		shown: boolean;
		children: Snippet;
		/** The same view for a neighbour page. */
		neighbour: Snippet;
		/** What stands over the view and stays put as it pages. */
		top?: Snippet;
		/** What stands under it, inside what a change of view zooms. */
		bottom?: Snippet;
	};

	let { shown, children, neighbour, top, bottom }: Props = $props();

	const shell = getSchedulerShell();

	// A neighbour brings its dates alone: the hours and their lines are those in view.
	const PEEK = [
		'pointer-events-none invisible absolute inset-0 group-data-paging/pager:visible',
		'[clip-path:inset(0_0_0_var(--scheduler-peek-inset,0px))] rtl:[clip-path:inset(0_var(--scheduler-peek-inset,0px)_0_0)]',
		'[&_[data-scheduler-axis]]:invisible [&_[data-scheduler-slot]]:invisible [&_[data-scheduler-all-day-label]]:invisible',
		'[&_[data-scheduler-header]]:border-transparent! [&_[data-scheduler-header]]:bg-transparent! [&_[data-scheduler-header]]:before:invisible',
		'[&_[data-scheduler-all-day-row]]:border-transparent!'
	];

	let host: HTMLDivElement;
	// The view whose neighbours are drawn. A change of view draws one page, not three.
	let peeked = $state<string>();
	const peeking = $derived(peeked === shell().view);
	// One neighbour a turn: two at once would be a long task under the next tap.
	let second = $state(false);
	const pages = $derived(second ? [-1, 1] : [1]);
	let paged = false;

	const current = $derived(shell().date?.toString() ?? today(shell().timeZone));
	const dateOf = (step: number) =>
		pageDate(current, shell().view, step, {
			days: shell().page.days as number | undefined,
			hidden: shell().page.hiddenWeekdays as unknown[] | undefined
		});

	const view = () =>
		host.querySelector<HTMLElement>(
			':scope > [data-scheduler-time-grid], :scope > [data-scheduler-month-grid]'
		);

	async function prepare() {
		if (peeking && second) return;
		peeked = shell().view;
		second = true;
		await tick();
	}

	const aim = (step: number) => shell().aim(step ? dateOf(step) : undefined);

	async function commit(step: number) {
		paged = true;
		shell().setDate(dateOf(step));
		shell().aim(undefined);
		await tick();
	}

	// On a phone the neighbours are drawn ahead, once the view has settled, so the first swipe
	// starts at once.
	$effect(() => {
		const view = shell().view;
		if (!shown || !matchMedia('(pointer: coarse)').matches) return;
		const idle = window.requestIdleCallback ?? ((run: () => void) => run());
		const first = window.setTimeout(
			() =>
				idle(() => {
					second = false;
					peeked = view;
				}),
			450
		);
		const then = window.setTimeout(() => idle(() => (second = true)), 800);
		return () => {
			window.clearTimeout(first);
			window.clearTimeout(then);
		};
	});

	// A date that changed by any other way comes in from the side it lies on.
	let last: { date: string; view: string } | undefined;
	$effect(() => {
		const next = { date: current, view: shell().view };
		const before = untrack(() => last);
		last = next;
		if (paged) {
			paged = false;
			return;
		}
		if (!shown || !before || before.view !== next.view || before.date === next.date) return;
		// Another day of the month in view moves nothing.
		if (next.view === 'month' && before.date.slice(0, 7) === next.date.slice(0, 7)) return;
		if (reducedMotion()) return;
		const side =
			(next.date > before.date ? 1 : -1) * (getComputedStyle(host).direction === 'rtl' ? -1 : 1);
		const { duration, easing } = springEasing('default');
		const moving = view()?.querySelectorAll(
			'[data-scheduler-column], [data-scheduler-week], [data-scheduler-all-day-row] > [data-scheduler-event]'
		);
		for (const node of moving ?? []) {
			node.animate(
				[{ transform: `translateX(${side * 32}px)`, opacity: 0 }, { opacity: 1, offset: 0.4 }, {}],
				{ duration, easing }
			);
		}
	});
</script>

<!-- `display: contents` while the view is another one, so the part takes no room. The outer box
	is what a change of view zooms. -->
<div
	class={shown ? 'relative flex min-h-0 min-w-0 flex-col' : 'contents'}
	data-scheduler-host={shown ? '' : undefined}
>
	{@render top?.()}
	<div
		bind:this={host}
		class={shown ? 'group/pager relative flex min-h-0 min-w-0 flex-col overflow-clip' : 'contents'}
		{@attach pager({ view, prepare, aim, commit })}
	>
		{@render children()}
		{#if peeking && shown}
			{#each pages as step (step)}
				<div class={PEEK} data-scheduler-peek inert aria-hidden="true">
					<div class="size-full" data-scheduler-peek-page={step}>
						<SchedulerPrimitive.Root
							{...shell().page}
							view={shell().view}
							date={dateOf(step)}
							readonly
							event={shell().event}
						>
							{@render neighbour()}
						</SchedulerPrimitive.Root>
					</div>
				</div>
			{/each}
		{/if}
	</div>
	{@render bottom?.()}
</div>
