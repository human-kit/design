<!--
	A fixture for the end-to-end tests, not a page of the docs: a select and a combobox in each form
	a picker takes, `popover`, `sheet` and `dialog`, and the dialog with several values and in a long
	list.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Button from '@registry/ui/button';
	import * as Combobox from '@registry/ui/combobox';
	import * as Select from '@registry/ui/select';

	const forms = ['popover', 'sheet', 'dialog'] as const;
	const provinces = [
		{ id: 'caba', label: 'Ciudad de Buenos Aires' },
		{ id: 'catamarca', label: 'Catamarca' },
		{ id: 'chaco', label: 'Chaco' },
		{ id: 'chubut', label: 'Chubut' },
		{ id: 'cordoba', label: 'Córdoba' },
		{ id: 'corrientes', label: 'Corrientes' },
		{ id: 'entre-rios', label: 'Entre Ríos' },
		{ id: 'formosa', label: 'Formosa' },
		{ id: 'jujuy', label: 'Jujuy' },
		{ id: 'la-pampa', label: 'La Pampa' },
		{ id: 'la-rioja', label: 'La Rioja' },
		{ id: 'mendoza', label: 'Mendoza' },
		{ id: 'misiones', label: 'Misiones' },
		{ id: 'neuquen', label: 'Neuquén' },
		{ id: 'rio-negro', label: 'Río Negro' },
		{ id: 'salta', label: 'Salta' },
		{ id: 'san-juan', label: 'San Juan' },
		{ id: 'san-luis', label: 'San Luis' },
		{ id: 'santa-cruz', label: 'Santa Cruz' },
		{ id: 'santa-fe', label: 'Santa Fe' },
		{ id: 'santiago', label: 'Santiago del Estero' },
		{ id: 'tierra-del-fuego', label: 'Tierra del Fuego' },
		{ id: 'tucuman', label: 'Tucumán' }
	];
	const few = provinces.slice(0, 5);

	let values = $state<Record<string, unknown>>({});
	// The tests wait for it: a press before hydration opens nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-col items-start gap-4 p-6" data-hydrated={hydrated || undefined}>
	<h1 class="sr-only">The forms of a picker</h1>
	<p data-testid="values">{JSON.stringify(values)}</p>

	{#each forms as form (form)}
		<div class="flex flex-wrap gap-2">
			<Select.Root
				items={provinces}
				placeholder="Choose"
				class="w-40"
				onChange={(value) => (values[`select-${form}`] = value)}
			>
				<Select.Label>Province {form}</Select.Label>
				<Select.Trigger />
				<Select.Content presentation={form}>
					{#each provinces as option (option.id)}
						<Select.Item id={option.id}>{option.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>

			<Combobox.Root
				class="w-40"
				aria-label="City {form}"
				placeholder="Search a city"
				items={provinces}
				presentation={form}
				onChange={(value) => (values[`combobox-${form}`] = value)}
			>
				{#each provinces as option (option.id)}
					<Combobox.Item id={option.id}>{option.label}</Combobox.Item>
				{/each}
			</Combobox.Root>
		</div>
	{/each}

	<div class="flex flex-wrap gap-2">
		<Select.Root
			items={few}
			selectionMode="multiple"
			placeholder="Choose"
			class="w-40"
			onChange={(value) => (values['select-several'] = value)}
		>
			<Select.Label>Several provinces</Select.Label>
			<Select.Trigger />
			<Select.Content presentation="dialog">
				{#each few as option (option.id)}
					<Select.Item id={option.id}>{option.label}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>

		<Combobox.Root
			class="w-56"
			aria-label="Several cities"
			items={few}
			selectionMode="multiple"
			presentation="dialog"
			onChange={(value) => (values['combobox-several'] = value)}
		>
			{#each few as option (option.id)}
				<Combobox.Item id={option.id}>{option.label}</Combobox.Item>
			{/each}
		</Combobox.Root>

		<Select.Root items={provinces} defaultValue="tierra-del-fuego" class="w-40">
			<Select.Label>Chosen far down</Select.Label>
			<Select.Trigger />
			<Select.Content presentation="dialog">
				{#each provinces as option (option.id)}
					<Select.Item id={option.id}>{option.label}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	</div>

	<div class="flex flex-wrap gap-2">
		<Combobox.Root
			class="w-40"
			aria-label="City auto"
			items={provinces}
			onChange={(value) => (values['combobox-auto'] = value)}
		>
			{#each provinces as option (option.id)}
				<Combobox.Item id={option.id}>{option.label}</Combobox.Item>
			{/each}
		</Combobox.Root>

		<Combobox.Root
			class="w-40"
			aria-label="Opens on focus"
			items={few}
			trigger="focus"
			presentation="dialog"
		>
			{#each few as option (option.id)}
				<Combobox.Item id={option.id}>{option.label}</Combobox.Item>
			{/each}
		</Combobox.Root>
	</div>

	<Button.Root variant="outline">After the fields</Button.Root>
</main>
