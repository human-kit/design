<script lang="ts">
	import { getSchedulerShell } from './context';
	import { pageDate, today } from './dates';
	import { pager } from './pager';
	import { springEasing, reducedMotion } from '@registry/lib/motion';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import { onMount, tick, untrack, type Snippet } from 'svelte';

	// Around a view: pages it under a finger, and slides it in after an arrow or a tap.
	type Props = {
		/** Whether the view of the root is this part's. */
		shown: boolean;
		children: Snippet;
		/** The same view for a neighbour page. */
		neighbour: Snippet;
		/** What stands over the view and stays put as it pages. */
		top?: Snippet;
	};

	let { shown, children, neighbour, top }: Props = $props();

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
	let peeking = $state(false);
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
		if (peeking) return;
		peeking = true;
		await tick();
	}

	const aim = (step: number) => shell().aim(step ? dateOf(step) : undefined);

	async function commit(step: number) {
		paged = true;
		shell().setDate(dateOf(step));
		shell().aim(undefined);
		await tick();
	}

	// On a phone the neighbours are drawn ahead, so the first swipe starts at once.
	onMount(() => {
		if (!matchMedia('(pointer: coarse)').matches) return;
		const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200));
		idle(() => (peeking = true));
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
		{#each [-1, 1] as step (step)}
			<div
				class={PEEK}
				data-scheduler-peek
				inert
				aria-hidden="true"
			>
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
</div>
