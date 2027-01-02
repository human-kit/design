<script lang="ts">
	import * as DateRangePicker from '@registry/ui/date-range-picker';

	const ways = [
		{
			presentation: 'popover',
			name: 'Popover',
			when: 'With a mouse: two months beside the field.'
		},
		{
			presentation: 'sheet',
			name: 'Sheet',
			when: 'On a phone: one month, with the start and the end above it.'
		},
		{
			presentation: 'dialog',
			name: 'Dialog',
			when: 'On a phone or a dense screen, when the stay deserves the whole attention.'
		}
	] as const;
</script>

<div class="flex w-full flex-col gap-4">
	{#each ways as way (way.presentation)}
		<div class="flex flex-col gap-1.5">
			<span class="text-body text-ink font-medium">{way.name}</span>
			<DateRangePicker.Root
				class="w-full max-w-72"
				aria-label="{way.name}: treatment dates"
				presentation={way.presentation}
				sheetTitle="Treatment dates"
			/>
			<p class="text-small text-ink-muted">{way.when}</p>
		</div>
	{/each}
</div>
