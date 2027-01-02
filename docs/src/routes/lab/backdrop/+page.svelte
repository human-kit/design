<!--
	A fixture for the end-to-end tests, not a page of the docs: one of each part that takes the
	screen, each with a trigger that leaves the theme's flag to say and one that says itself.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { buttonVariants } from '@registry/ui/button';
	import * as Autocomplete from '@registry/ui/autocomplete';
	import * as Button from '@registry/ui/button';
	import * as ColorPicker from '@registry/ui/color-picker';
	import * as Combobox from '@registry/ui/combobox';
	import * as DatePicker from '@registry/ui/date-picker';
	import * as DateRangePicker from '@registry/ui/date-range-picker';
	import * as Select from '@registry/ui/select';
	import * as TimePicker from '@registry/ui/time-picker';
	import * as CommandPalette from '@registry/ui/command-palette';
	import * as Dialog from '@registry/ui/dialog';
	import * as Drawer from '@registry/ui/drawer';
	import * as PreviewCard from '@registry/ui/preview-card';

	const said = [
		{ name: 'flag', backdrop: undefined },
		{ name: 'blur', backdrop: 'blur' },
		{ name: 'dim', backdrop: 'dim' }
	] as const;

	// The pickers say it for their sheet and their dialog.
	const pickers = [
		{ form: 'sheet', backdrop: 'blur' },
		{ form: 'dialog', backdrop: 'dim' }
	] as const;
	const cities = [{ id: 'rosario', label: 'Rosario' }];

	let palette = $state<(typeof said)[number]['name'] | null>(null);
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
	{#each said as { name, backdrop } (name)}
		<div class="flex flex-wrap gap-2">
			<Dialog.Root>
				<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Dialog {name}</Dialog.Trigger
				>
				<Dialog.Content {backdrop} presentation="dialog">
					<Dialog.Header><Dialog.Title>Dialog {name}</Dialog.Title></Dialog.Header>
					<Dialog.Body><p>Lucía Fernández, Sede Rosario.</p></Dialog.Body>
				</Dialog.Content>
			</Dialog.Root>
			<Drawer.Root side="bottom">
				<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Drawer {name}</Drawer.Trigger
				>
				<Drawer.Content side="bottom" {backdrop}>
					<Drawer.Header><Drawer.Title>Drawer {name}</Drawer.Title></Drawer.Header>
					<Drawer.Body><p>Lucía Fernández, Sede Rosario.</p></Drawer.Body>
				</Drawer.Content>
			</Drawer.Root>
			<Button.Root variant="outline" onclick={() => (palette = name)}>Palette {name}</Button.Root>
			<CommandPalette.Root
				bind:open={() => palette === name, (open) => (palette = open ? name : null)}
				hotkey={false}
				{backdrop}
				items={[{ id: 'visit', label: 'New visit', onSelect: () => {} }]}
			/>
			<PreviewCard.Root>
				<PreviewCard.Trigger href="#{name}">Card {name}</PreviewCard.Trigger>
				<PreviewCard.Content {backdrop}>Gynaecologist, Rosario</PreviewCard.Content>
			</PreviewCard.Root>
		</div>
	{/each}
	{#each pickers as { form, backdrop } (form)}
		<div class="flex flex-wrap items-start gap-2">
			<Select.Root items={cities} placeholder="Choose" class="w-40">
				<Select.Label>Select {form}</Select.Label>
				<Select.Trigger />
				<Select.Content presentation={form} {backdrop}>
					{#each cities as city (city.id)}
						<Select.Item id={city.id}>{city.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
			<Combobox.Root
				class="w-40"
				aria-label="Combobox {form}"
				items={cities}
				presentation={form}
				{backdrop}
			>
				{#each cities as city (city.id)}
					<Combobox.Item id={city.id}>{city.label}</Combobox.Item>
				{/each}
			</Combobox.Root>
			<Autocomplete.Root>
				<Autocomplete.Content presentation={form} {backdrop} title="Autocomplete {form}">
					{#snippet trigger(props)}
						<Button.Root variant="outline" {...props}>Autocomplete {form}</Button.Root>
					{/snippet}
					<Autocomplete.List aria-label="Cities">
						{#each cities as city (city.id)}
							<Autocomplete.Item id={city.id}>{city.label}</Autocomplete.Item>
						{/each}
					</Autocomplete.List>
				</Autocomplete.Content>
			</Autocomplete.Root>
			<DatePicker.Root class="w-44" aria-label="Date {form}" presentation={form} {backdrop} />
			<DateRangePicker.Root class="w-72" aria-label="Range {form}" presentation={form} {backdrop} />
			<TimePicker.Root class="w-32" aria-label="Time {form}" presentation={form} {backdrop} />
			<ColorPicker.Root label="Colour {form}" presentation={form} {backdrop} />
		</div>
	{/each}
	<!-- A long page behind, for a blur to have something to frost. -->
	{#each Array.from({ length: 30 }, (_, index) => index + 1) as visit (visit)}
		<p>Visit {visit} · Lucía Fernández · Sede Rosario</p>
	{/each}
</main>
