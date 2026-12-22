<script lang="ts">
	import { getSchedulerShell } from './context';
	import { format } from './formats';
	import { timeline } from '@registry/lib/timeline-recipe';
	import { pressable } from '@registry/lib/motion';
	import { getLocaleContext } from '@human-kit/ui/locale-provider';
	import type { SchedulerColumn } from '@human-kit/ui/scheduler';
	import { readable } from 'svelte/store';

	// The weekday beside its number, under it on a phone, today in a filled circle. A press
	// opens that day.
	let { column }: { column: SchedulerColumn } = $props();

	const shell = getSchedulerShell();
	const locale = getLocaleContext()?.locale ?? readable(undefined);

	const text = (options: Intl.DateTimeFormatOptions) =>
		format(new Date(column.date.toString()), $locale, { ...options, timeZone: 'UTC' });

	function open() {
		shell().setDate(column.date.toString());
		shell().setView('day');
	}
</script>

<button
	type="button"
	class="group/open focus-visible:shadow-focus flex size-full min-w-0 cursor-pointer items-center justify-center gap-1 rounded-lg outline-hidden max-sm:flex-col max-sm:gap-0"
	aria-label={text({ weekday: 'long', month: 'long', day: 'numeric' })}
	onclick={open}
	{@attach pressable}
>
	<span class={[timeline.caption, 'first-letter:uppercase']} aria-hidden="true">
		{text({ weekday: 'short' })}
	</span>
	<span
		class={[
			'grid size-6 place-items-center rounded-full text-[length:var(--control-text-sm,0.75rem)] tabular-nums transition-[background-color,scale] duration-150 group-active/open:scale-90',
			column.today
				? 'bg-primary text-on-primary font-semibold'
				: 'text-ink group-hover/open:bg-hover'
		]}
		data-scheduler-day-number
		aria-hidden="true"
	>
		{text({ day: 'numeric' })}
	</span>
</button>
