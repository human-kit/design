<script lang="ts">
	import * as DatePicker from '@registry/ui/date-picker';
	import * as Field from '@registry/ui/field';

	let value = $state<string | null>(null);

	// The clinic transfers on weekdays only. The day is read at noon so no time zone moves it.
	const isWeekend = (date: string) => [0, 6].includes(new Date(`${date}T12:00:00`).getDay());
	const error = $derived(value && isWeekend(value) ? 'Transfers run Monday to Friday.' : undefined);
</script>

<Field.Root label="Transfer day" description="A weekday in December." {error} class="w-48">
	{#snippet children(control)}
		<DatePicker.Root
			bind:value
			minValue="2026-12-01"
			maxValue="2026-12-31"
			isDateUnavailable={isWeekend}
			aria-labelledby={control['aria-labelledby']}
			aria-describedby={control['aria-describedby']}
			invalid={control.invalid}
		/>
	{/snippet}
</Field.Root>
