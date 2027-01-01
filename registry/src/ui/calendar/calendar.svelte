<script lang="ts">
	import { calendarVariants, type CalendarVariant } from './calendar-variants';
	import { useLabels } from '@registry/lib/labels';
	import { Calendar as CalendarPrimitive } from '@human-kit/ui/calendar';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import type { ComponentProps } from 'svelte';
	import { buttonVariants } from '@registry/ui/button';
	import CalendarMotion from './calendar-motion.svelte';
	import CalendarWeekdays from './calendar-weekdays.svelte';

	type Props = ComponentProps<typeof CalendarPrimitive.Root> & {
		variant?: CalendarVariant;
		/** How the weekdays are written. Names too wide for the columns are written shorter. */
		weekdayStyle?: 'narrow' | 'short' | 'long';
		/** The names of the two arrows, read aloud. */
		previousLabel?: string;
		nextLabel?: string;
	};

	let {
		value = $bindable(),
		variant = 'outline',
		weekdayStyle = 'short',
		previousLabel,
		nextLabel,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const styles = $derived(calendarVariants({ variant }));
	const navButton = buttonVariants({
		variant: 'ghost',
		size: 'icon-sm',
		class: 'rtl:-scale-x-100'
	});
</script>

<!-- The value is a day or a stretch, as `selectionMode` says; the root checks the pair. -->
<CalendarPrimitive.Root
	bind:value={() => value as never, (next) => (value = next)}
	monthHeadingStyle="month-year"
	class={styles.root({ class: className })}
	{...restProps}
>
	<div class={styles.header()}>
		<CalendarPrimitive.Heading class={styles.heading()} />
		<div class={styles.nav()}>
			<CalendarPrimitive.TriggerPrevious
				aria-label={previousLabel ?? labels.previousMonth}
				class={navButton}
			>
				<ChevronLeft aria-hidden="true" />
			</CalendarPrimitive.TriggerPrevious>
			<CalendarPrimitive.TriggerNext aria-label={nextLabel ?? labels.nextMonth} class={navButton}>
				<ChevronRight aria-hidden="true" />
			</CalendarPrimitive.TriggerNext>
		</div>
	</div>
	<CalendarPrimitive.Grid {weekdayStyle} class={styles.grid()}>
		<CalendarWeekdays {weekdayStyle} class={styles.headerCell()} />
		<CalendarPrimitive.GridBody>
			{#snippet children(date)}
				<CalendarPrimitive.BodyCell {date} class={styles.cell()} />
			{/snippet}
		</CalendarPrimitive.GridBody>
	</CalendarPrimitive.Grid>
	<CalendarMotion />
</CalendarPrimitive.Root>
