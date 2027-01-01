<script lang="ts">
	import * as DatePicker from '@registry/ui/date-picker';
	import * as Field from '@registry/ui/field';

	const ways = [
		{
			presentation: 'popover',
			name: 'Popover',
			when: 'With a mouse: the month beside the field it fills.'
		},
		{ presentation: 'sheet', name: 'Sheet', when: 'On a phone: days as large as a thumb.' },
		{
			presentation: 'dialog',
			name: 'Dialog',
			when: 'On a phone or a dense screen, when the day deserves the whole attention.'
		}
	] as const;
</script>

<div class="grid w-full gap-4 sm:grid-cols-3">
	{#each ways as way (way.presentation)}
		<Field.Root label={way.name} description={way.when}>
			{#snippet children(control)}
				<DatePicker.Root
					aria-labelledby={control['aria-labelledby']}
					aria-describedby={control['aria-describedby']}
					presentation={way.presentation}
					sheetTitle="Appointment day"
				/>
			{/snippet}
		</Field.Root>
	{/each}
</div>
