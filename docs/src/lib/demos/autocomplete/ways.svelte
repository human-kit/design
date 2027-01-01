<script lang="ts">
	import * as Autocomplete from '@registry/ui/autocomplete';
	import * as Button from '@registry/ui/button';

	const ways = [
		{
			presentation: 'popover',
			name: 'Popover',
			when: 'With a mouse: a short search beside its button.'
		},
		{ presentation: 'sheet', name: 'Sheet', when: 'On a phone: the rows under a thumb.' },
		{
			presentation: 'dialog',
			name: 'Dialog',
			when: 'On a phone or a dense screen, when the choice deserves the whole attention.'
		}
	] as const;

	const tests = [
		'Blood count',
		'Blood glucose',
		'Cholesterol',
		'Ferritin',
		'Hemoglobin A1c',
		'Liver panel',
		'Thyroid panel',
		'Vitamin D'
	];

	let chosen = $state<Record<string, Set<string | number>>>({});
</script>

<div class="grid w-full gap-4 sm:grid-cols-3">
	{#each ways as way (way.presentation)}
		{@const value = chosen[way.presentation] ?? new Set<string | number>()}
		<div class="flex flex-col items-start gap-1.5">
			<Autocomplete.Root>
				<Autocomplete.Content
					presentation={way.presentation}
					title="Add a test"
					placeholder="Search tests…"
				>
					{#snippet trigger(props)}
						<Button.Root variant="outline" {...props}>
							{way.name}{value.size ? `: ${[...value][0]}` : ''}
						</Button.Root>
					{/snippet}
					<Autocomplete.List
						aria-label="Tests"
						{value}
						onChange={(next) => (chosen = { ...chosen, [way.presentation]: next })}
					>
						{#each tests as test (test)}
							<Autocomplete.Item id={test}>{test}</Autocomplete.Item>
						{/each}
						<Autocomplete.Empty>No tests match</Autocomplete.Empty>
					</Autocomplete.List>
				</Autocomplete.Content>
			</Autocomplete.Root>
			<p class="text-small text-ink-muted">{way.when}</p>
		</div>
	{/each}
</div>
