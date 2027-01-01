<script lang="ts">
	import * as TimePicker from '@registry/ui/time-picker';

	const ways = [
		{
			presentation: 'popover',
			name: 'Popover',
			when: 'With a mouse: the wheels beside their field.'
		},
		{ presentation: 'sheet', name: 'Sheet', when: 'On a phone: rows and wheels for a thumb.' },
		{
			presentation: 'dialog',
			name: 'Dialog',
			when: 'On a phone or a dense screen, when the time deserves the whole attention.'
		}
	] as const;
</script>

<div class="grid w-full gap-4 sm:grid-cols-3">
	{#each ways as way (way.presentation)}
		<div class="flex flex-col gap-1.5">
			<span class="text-body text-ink font-medium">{way.name}</span>
			<TimePicker.Root
				class="w-32"
				aria-label="{way.name}: appointment time"
				presentation={way.presentation}
				sheetTitle="Appointment time"
				defaultValue="09:30"
			/>
			<p class="text-small text-ink-muted">{way.when}</p>
		</div>
	{/each}
</div>
