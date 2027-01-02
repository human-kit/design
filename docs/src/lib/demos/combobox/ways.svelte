<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';
	import * as Field from '@registry/ui/field';

	const labs = [
		{ id: 'cuyo', name: 'Laboratorio Cuyo' },
		{ id: 'litoral', name: 'Diagnóstico Litoral' },
		{ id: 'pampa', name: 'Genética Pampeana' },
		{ id: 'patagonia', name: 'Laboratorio Patagonia' },
		{ id: 'rio', name: 'Biología Río de la Plata' }
	];
	const ways = [
		{
			presentation: 'popover',
			name: 'Popover',
			when: 'With a mouse: the rows under the text being typed.'
		},
		{ presentation: 'sheet', name: 'Sheet', when: 'On a phone: the search above the keyboard.' },
		{
			presentation: 'dialog',
			name: 'Dialog',
			when: 'On a phone or a dense screen, when the search deserves the whole attention.'
		}
	] as const;
</script>

<div class="grid w-full gap-4 sm:grid-cols-3">
	{#each ways as way (way.presentation)}
		<Field.Root label={way.name} description={way.when}>
			{#snippet children(control)}
				<Combobox.Root
					items={labs}
					placeholder="Search a lab"
					aria-labelledby={control['aria-labelledby']}
					aria-describedby={control['aria-describedby']}
					presentation={way.presentation}
					sheetTitle="Laboratory"
				>
					{#each labs as lab (lab.id)}
						<Combobox.Item id={lab.id}>{lab.name}</Combobox.Item>
					{/each}
				</Combobox.Root>
			{/snippet}
		</Field.Root>
	{/each}
</div>
