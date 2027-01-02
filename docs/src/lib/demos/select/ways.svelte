<script lang="ts">
	import * as Select from '@registry/ui/select';

	const provinces = [
		{ id: 'caba', label: 'Ciudad de Buenos Aires' },
		{ id: 'cordoba', label: 'Córdoba' },
		{ id: 'mendoza', label: 'Mendoza' },
		{ id: 'santa-fe', label: 'Santa Fe' },
		{ id: 'tucuman', label: 'Tucumán' }
	];
	const ways = [
		{
			presentation: 'popover',
			name: 'Popover',
			when: 'With a mouse: a short choice beside its field.'
		},
		{ presentation: 'sheet', name: 'Sheet', when: 'On a phone: the list comes to the thumb.' },
		{
			presentation: 'dialog',
			name: 'Dialog',
			when: 'On a phone or a dense screen, when the choice deserves the whole attention.'
		}
	] as const;
</script>

<div class="grid w-full gap-4 sm:grid-cols-3">
	{#each ways as way (way.presentation)}
		<div class="flex flex-col gap-1.5">
			<Select.Root items={provinces} placeholder="Choose" class="w-full">
				<Select.Label>{way.name}</Select.Label>
				<Select.Trigger />
				<Select.Content presentation={way.presentation} sheetTitle="Province">
					{#each provinces as option (option.id)}
						<Select.Item id={option.id}>{option.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
			<p class="text-small text-ink-muted">{way.when}</p>
		</div>
	{/each}
</div>
