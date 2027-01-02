<!--
	The two dates of a range at the head of its panel, the one being picked or dragged ringed. Inside
	the calendar, whose state it reads: a start taken shows before the range is.
-->
<script lang="ts">
	import { useCalendarContext } from '@human-kit/ui/calendar';

	type Props = {
		startLabel: string;
		endLabel: string;
		locale: string;
		/** The end that holds while the other is dragged. */
		anchor?: string | null;
	};

	let { startLabel, endLabel, locale, anchor = null }: Props = $props();

	const calendar = useCalendarContext();
	const range = $derived(calendar.rangeValue);
	const format = $derived(
		new Intl.DateTimeFormat(locale, {
			day: 'numeric',
			month: 'short',
			year: 'numeric',
			timeZone: 'UTC'
		})
	);
	const text = (value?: string) => (value ? format.format(new Date(`${value}T00:00:00Z`)) : '—');
	const active = $derived.by(() => {
		if (anchor) return range?.start === anchor ? 'end' : 'start';
		return calendar.isPickingEnd ? 'end' : 'start';
	});
	const ends = $derived([
		{ part: 'start', label: startLabel, value: range?.start },
		{ part: 'end', label: endLabel, value: range?.end }
	]);
</script>

<dl class="mb-1 grid w-full shrink-0 grid-cols-2 gap-1" data-range-ends="">
	{#each ends as end (end.part)}
		<div
			class="bg-ink/4 data-active:inset-ring-primary corner-control flex min-w-0 flex-col rounded-[var(--row-radius,0.5rem)] px-[var(--row-px,0.375rem)] py-1 data-active:inset-ring"
			data-active={active === end.part || undefined}
		>
			<dt class="text-caption text-ink-muted">{end.label}</dt>
			<dd class="text-body text-ink truncate tabular-nums">{text(end.value)}</dd>
		</div>
	{/each}
</dl>
