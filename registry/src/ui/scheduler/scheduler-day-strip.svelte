<script lang="ts">
	import { getSchedulerShell } from './context';
	import { format } from './formats';
	import { formatDay, localeFirstDay, parseDay, today, weekStart, weekdayIndex } from './dates';
	import { timeline } from '@registry/lib/timeline-recipe';
	import { pressable } from '@registry/lib/motion';
	import { getLocaleContext } from '@human-kit/ui/locale-provider';
	import { onMount } from 'svelte';
	import { readable } from 'svelte/store';

	// The week of the day in view. The circle travels to the day picked, as on a phone's calendar.
	const shell = getSchedulerShell();
	const locale = getLocaleContext()?.locale ?? readable(undefined);

	let mounted = $state(false);
	onMount(() => (mounted = true));

	// Without `date` and `timeZone` only the browser knows which day is today.
	const now = $derived(shell().timeZone || mounted ? today(shell().timeZone) : undefined);
	const current = $derived(shell().aimed ?? shell().date?.toString() ?? now);
	const first = $derived(
		shell().page.firstDayOfWeek !== undefined
			? weekdayIndex(shell().page.firstDayOfWeek)
			: localeFirstDay($locale)
	);
	const days = $derived.by(() => {
		if (!current) return [];
		const start = weekStart(parseDay(current), first);
		return Array.from({ length: 7 }, (_, index) => formatDay(start + index));
	});
	const picked = $derived(current ? days.indexOf(current) : -1);

	const text = (date: string, options: Intl.DateTimeFormatOptions) =>
		format(new Date(date), $locale, { ...options, timeZone: 'UTC' });

	// A swipe along the strip goes a week.
	let swipe: number | null = null;
	// A sideways finger keeps its moves: left to the browser, it would fling and eat the next tap.
	function holdFling(node: HTMLElement) {
		const move = (event: TouchEvent) => {
			const dx = swipe === null ? 0 : Math.abs(event.touches[0].clientX - swipe);
			if (dx > 8 && event.cancelable) event.preventDefault();
		};
		node.addEventListener('touchmove', move, { passive: false });
		return () => node.removeEventListener('touchmove', move);
	}
	function release(event: PointerEvent) {
		if (swipe === null || !current) return;
		const distance = event.clientX - swipe;
		swipe = null;
		if (Math.abs(distance) < 40) return;
		const side = getComputedStyle(event.currentTarget as Element).direction === 'rtl' ? -1 : 1;
		shell().setDate(formatDay(parseDay(current) - Math.sign(distance) * side * 7));
	}
</script>

<div
	class="border-line relative grid touch-pan-y grid-cols-7 border-b px-1 py-1.5 select-none"
	role="group"
	aria-label="Week"
	data-scheduler-strip
	{@attach holdFling}
	onpointerdown={(event) => (swipe = event.clientX)}
	onpointerup={release}
	onpointercancel={() => (swipe = null)}
>
	{#if picked >= 0}
		<span class="pointer-events-none absolute inset-x-1 bottom-1.5 flex h-8" aria-hidden="true">
			<span
				class="ease-spring-snappy flex w-1/7 justify-center transition-transform duration-(--duration-spring-snappy) motion-reduce:transition-none rtl:-scale-x-100"
				style:transform="translateX({picked * 100}%)"
			>
				<span class={['size-8 rounded-full', current === now ? 'bg-primary' : 'bg-ink']}></span>
			</span>
		</span>
	{/if}
	{#each days as date (date)}
		<button
			type="button"
			class="group focus-visible:shadow-focus relative flex cursor-pointer flex-col items-center gap-0.5 rounded-[max(calc(0.5rem*var(--corner-scale,1)),var(--pill-radius,0px))] outline-hidden"
			aria-label={text(date, { weekday: 'long', month: 'long', day: 'numeric' })}
			aria-pressed={date === current}
			aria-current={date === now ? 'date' : undefined}
			onclick={() => shell().setDate(date)}
			{@attach pressable}
		>
			<span class={[timeline.caption, 'text-ink-subtle uppercase']} aria-hidden="true">
				{text(date, { weekday: 'narrow' })}
			</span>
			<span
				class={[
					'text-body grid size-8 place-items-center tabular-nums transition-[color,scale] duration-150 group-active:scale-90',
					date === current
						? current === now
							? 'text-on-primary font-semibold'
							: 'text-surface font-semibold'
						: date === now
							? 'text-primary-ink font-semibold'
							: 'text-ink'
				]}
				aria-hidden="true"
			>
				{text(date, { day: 'numeric' })}
			</span>
		</button>
	{/each}
</div>
