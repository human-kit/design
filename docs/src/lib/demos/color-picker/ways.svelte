<script lang="ts">
	import * as ColorPicker from '@registry/ui/color-picker';

	const ways = [
		{
			presentation: 'popover',
			name: 'Popover',
			when: 'With a mouse: the picker beside its field.'
		},
		{ presentation: 'sheet', name: 'Sheet', when: 'On a phone: a square and strips for a thumb.' },
		{
			presentation: 'dialog',
			name: 'Dialog',
			when: 'On a phone or a dense screen, when the colour deserves the whole attention.'
		}
	] as const;

	const SWATCHES = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#64748b'];
</script>

<div class="grid w-full gap-4 sm:grid-cols-3">
	{#each ways as way (way.presentation)}
		<div class="flex flex-col gap-1.5">
			<ColorPicker.Root
				class="w-full"
				label={way.name}
				presentation={way.presentation}
				sheetTitle="Calendar colour"
				swatches={SWATCHES}
			/>
			<p class="text-small text-ink-muted">{way.when}</p>
		</div>
	{/each}
</div>
