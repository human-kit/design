<script lang="ts" generics="T extends SchedulerEvent = SchedulerEvent">
	import { setSchedulerClasses, setSchedulerShell } from './context';
	import { today } from './dates';
	import { lift } from '@registry/lib/lift';
	import Detail from './scheduler-detail.svelte';
	import Event from './scheduler-event.svelte';
	import { schedulerClasses, schedulerVariants, type SchedulerVariant } from './scheduler-variants';
	import type { SchedulerEvent } from './types';
	import { zoomFrom } from './zoom';
	import { cn } from '@registry/lib/utils';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import type {
		SchedulerClasses,
		SchedulerItem,
		SchedulerPressDetails,
		SchedulerRootProps,
		SchedulerView
	} from '@human-kit/ui/scheduler';
	import { getLocaleContext } from '@human-kit/ui/locale-provider';
	import { onMount, tick, untrack, type Snippet } from 'svelte';
	import { readable } from 'svelte/store';

	type Props = Omit<SchedulerRootProps<T>, 'class' | 'classes'> & {
		class?: string;
		classes?: SchedulerClasses;
		variant?: SchedulerVariant;
		/**
		 * What an opened event shows under its title and time. With it, a press on an event opens a
		 * sheet on a phone and a panel beside the event elsewhere.
		 */
		detail?: Snippet<[{ event: T; close: () => void }]>;
	};

	let {
		variant = 'outline',
		class: className,
		classes,
		event: eventSnippet,
		children,
		events = $bindable([]),
		date = $bindable(),
		view = $bindable('week'),
		element = $bindable(null),
		detail,
		onEventPress,
		onViewChange,
		onDateChange,
		days,
		...restProps
	}: Props = $props();

	setSchedulerClasses(() => classes);
	function setDate(next: string) {
		date = next;
		onDateChange?.(next);
	}
	function setView(next: SchedulerView) {
		view = next;
		onViewChange?.(next);
	}

	let aimed = $state<string>();

	// Unknown in server HTML, where CSS alone tells a phone apart.
	let narrow = $state<boolean>();
	onMount(() => {
		const query = matchMedia('(max-width: 639px)');
		const read = () => (narrow = query.matches);
		read();
		query.addEventListener('change', read);
		return () => query.removeEventListener('change', read);
	});
	// Seven columns of a phone cut every name: its week is three days, paged by the finger.
	const shownDays = $derived(
		days ?? (narrow && !(restProps.resources as unknown[] | undefined)?.length ? 3 : 7)
	);

	// What a neighbour page takes over: everything that draws, nothing that answers.
	const page = $derived.by(() => {
		const own: Record<string, unknown> = {
			...restProps,
			days: shownDays,
			events,
			classes: merged
		};
		for (const key of ['id', 'onRangeChange', 'onCreate', 'onMorePress', 'canChange']) {
			delete own[key];
		}
		return own;
	});
	setSchedulerShell(() => ({
		view,
		date,
		timeZone: restProps.timeZone,
		page,
		event: shownEvent as unknown as Snippet<[SchedulerItem]>,
		aimed,
		narrow,
		opened: open ? opened?.id : undefined,
		press: press as (event: never, details: SchedulerPressDetails) => void,
		aim: (next) => (aimed = next),
		setDate,
		setView
	}));

	const locale = getLocaleContext()?.locale ?? readable(undefined);
	let opened = $state.raw<{ id: T['id']; element: HTMLElement; sheet: boolean }>();
	let open = $state(false);
	const openedEvent = $derived(events.find((event) => event.id === opened?.id));
	// A press that lifted the event moved it, and opens nothing.
	let lifted = false;

	function press(event: T, details: SchedulerPressDetails) {
		onEventPress?.(event, details);
		if (!detail || lifted) return;
		opened = {
			id: event.id,
			element: details.element,
			sheet: matchMedia('(max-width: 639px)').matches
		};
		open = true;
	}

	// The day under the last press is where a change of view grows from.
	let touched: { box: DOMRect; time: number } | undefined;
	let pointerType = 'mouse';
	function pressDown(event: PointerEvent) {
		lifted = false;
		pointerType = event.pointerType;
		const day = (event.target as Element).closest(
			'[data-scheduler-day], [data-scheduler-column-header]'
		);
		if (day) touched = { box: day.getBoundingClientRect(), time: performance.now() };
	}

	// Under a finger a month is read, not edited. On a phone a tap picks the day, listed under
	// the month, and a second one opens it; on a wider touch screen the first tap opens it.
	function openDay(event: MouseEvent) {
		const day = (event.target as Element).closest<HTMLElement>('[data-scheduler-day]');
		const phone = matchMedia('(max-width: 639px)').matches;
		if (!day || (!phone && pointerType !== 'touch')) return;
		event.preventDefault();
		const next = day.dataset.schedulerDay!;
		const picked = next === (date?.toString() ?? today(restProps.timeZone));
		setDate(next);
		if (!phone || picked) setView('day');
	}

	let previous: SchedulerView | undefined;
	$effect.pre(() => {
		const next = view;
		const before = previous;
		previous = next;
		untrack(() => {
			const root = element;
			if (!root || !before || before === next) return;
			const recent = touched && performance.now() - touched.time < 1000 ? touched.box : undefined;
			const day = date?.toString() ?? today(restProps.timeZone);
			const play = zoomFrom(root, before, next, day, recent);
			if (play) void tick().then(play);
		});
	});

	// The primitive joins classes without merging them, so a consumer's are merged here.
	const merged = $derived.by(() => {
		const result: Record<string, string> = {};
		const own = classes as Record<string, string | undefined> | undefined;
		for (const [key, value] of Object.entries(schedulerClasses)) {
			result[key] = cn(value, own?.[key]);
		}
		return result;
	});
	const styles = $derived(schedulerVariants({ variant }));
</script>

{#snippet shownEvent(item: SchedulerItem<T>)}
	{#if eventSnippet}
		{@render eventSnippet(item)}
	{:else}
		<Event {item} />
	{/if}
{/snippet}

<div class="contents" onpointerdowncapture={pressDown} onclickcapture={openDay}>
	<SchedulerPrimitive.Root
		bind:events
		bind:date
		bind:view
		bind:element
		days={shownDays}
		class={styles.root({
			class: [
				!!(restProps.resources as unknown[] | undefined)?.length &&
					'max-sm:[--scheduler-column-width:9rem]',
				className
			]
		})}
		classes={merged}
		event={shownEvent}
		onEventPress={press}
		{onViewChange}
		{onDateChange}
		{...restProps}
		{@attach lift(
			{
				item: '[data-scheduler-event]',
				key: 'data-event-id',
				resize: '[data-scheduler-resize]',
				ignore: '[data-scheduler-peek]'
			},
			() => (lifted = true)
		)}
	>
		{@render children?.()}
	</SchedulerPrimitive.Root>
</div>

{#if detail && opened && openedEvent}
	<Detail
		bind:open
		event={openedEvent}
		element={opened.element}
		sheet={opened.sheet}
		timeZone={restProps.timeZone}
		locale={$locale}
		children={detail as unknown as Snippet<[{ event: SchedulerEvent; close: () => void }]>}
	/>
{/if}
