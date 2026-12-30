<script lang="ts">
	import { getSchedulerShell } from './context';
	import { parseDay } from './dates';
	import { reducedMotion, springEasing } from '@registry/lib/motion';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import { getLocaleContext } from '@human-kit/ui/locale-provider';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { readable } from 'svelte/store';

	// The day picked in a phone's month, listed under it.
	let { date }: { date: string } = $props();

	const shell = getSchedulerShell();
	const locale = getLocaleContext()?.locale ?? readable(undefined);
	const title = $derived(
		new Intl.DateTimeFormat($locale, {
			weekday: 'long',
			month: 'long',
			day: 'numeric',
			timeZone: 'UTC'
		}).format(parseDay(date) * 86_400_000)
	);

	// The list is a scheduler of its own: what happens in it is not the month's.
	const own = (event: Event) => event.stopPropagation();

	let first = true;
	function arrive(node: HTMLElement) {
		if (!first && !reducedMotion()) {
			node.animate([{ opacity: 0, translate: '0 6px' }, {}], springEasing('snappy'));
		}
		first = false;
	}
</script>

<div class="border-line border-t sm:hidden" data-scheduler-day-list={date}>
	<button
		type="button"
		class="press text-small focus-visible:shadow-focus-inset flex h-9 w-full cursor-pointer items-center justify-between gap-2 px-3 font-semibold outline-hidden first-letter:uppercase"
		onclick={() => shell().setView('day')}
	>
		{title}
		<ChevronRight class="text-ink-subtle size-4 rtl:-scale-x-100" aria-hidden="true" />
	</button>
	{#key date}
		<div {@attach arrive}>
			<SchedulerPrimitive.Root
				{...shell().page}
				view="agenda"
				{date}
				agendaDays={1}
				readonly
				event={shell().event}
				onEventPress={shell().press}
				onclick={own}
				onpointerdown={own}
				onkeydown={own}
			>
				<SchedulerPrimitive.Agenda
					class="text-ink-muted [&_[data-scheduler-event]]:text-ink px-1 pb-2 [&_[data-scheduler-agenda-day]]:border-0 [&_[data-scheduler-agenda-day]]:p-0 [&_[data-scheduler-agenda-header]]:hidden [&:not(:has(>*))]:px-3 [&:not(:has(>*))]:pt-1"
				/>
			</SchedulerPrimitive.Root>
		</div>
	{/key}
</div>
