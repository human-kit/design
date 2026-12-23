<!--
	A fixture for the end-to-end tests and the screenshots of the on-screen keyboard, not a page of
	the docs: the overlays that hold a text field, each opened with its field focused. The tests
	shrink the visible part of the page as a phone's keyboard does, and check that each panel ends
	above it.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Button from '@registry/ui/button';
	import * as Combobox from '@registry/ui/combobox';
	import { buttonVariants } from '@registry/ui/button';
	import * as CommandPalette from '@registry/ui/command-palette';
	import { type CommandPaletteItem } from '@registry/ui/command-palette';
	import * as Dialog from '@registry/ui/dialog';
	import * as Drawer from '@registry/ui/drawer';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import * as Popover from '@registry/ui/popover';
	import User from '@lucide/svelte/icons/user';

	const first = ['Ana', 'Lucía', 'Marta', 'Sofía', 'Valentina', 'Camila', 'Laura', 'Paula'];
	const surnames = ['Gómez', 'Pérez', 'Díaz', 'Romero', 'Ruiz', 'Vega', 'Luna', 'Castro'];
	const patients = Array.from({ length: 40 }, (_, index) => {
		const record = `HC-${String(index + 1).padStart(5, '0')}`;
		return { record, name: `${first[index % first.length]} ${surnames[(index * 3) % 8]}` };
	});

	let paletteOpen = $state(false);
	const items: CommandPaletteItem[] = patients.map(({ record, name }) => ({
		id: record,
		label: `Open ${name} · ${record}`,
		icon: User,
		onSelect: () => {}
	}));

	let query = $state('');
	const found = $derived(
		patients.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()))
	);

	// The tests wait for it: a click before hydration opens nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-wrap gap-4 p-4" data-hydrated={hydrated || undefined}>
	<Button.Root variant="outline" onclick={() => (paletteOpen = true)}>Find a record</Button.Root>
	<CommandPalette.Root bind:open={paletteOpen} {items} />

	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>New supplier</Dialog.Trigger>
		<Dialog.Content>
			<Dialog.Header>
				<Dialog.Title>New supplier</Dialog.Title>
				<Dialog.Description>It shows up in purchase orders right away.</Dialog.Description>
			</Dialog.Header>
			<!-- A form around the body and the footer, as one writes it to submit with its button. -->
			<form onsubmit={(event) => event.preventDefault()}>
				<Dialog.Body>
					<Field.Root label="Legal name" required>
						{#snippet children(control)}
							<Input.Root {...control} placeholder="Laboratorio Andino S.A." />
						{/snippet}
					</Field.Root>
					<Field.Root label="CUIT">
						{#snippet children(control)}
							<Input.Root {...control} placeholder="30-71234567-9" />
						{/snippet}
					</Field.Root>
					<Field.Root label="Email" description="Where purchase orders are sent.">
						{#snippet children(control)}
							<Input.Root {...control} type="email" placeholder="compras@andino.com.ar" />
						{/snippet}
					</Field.Root>
					<Field.Root label="Phone">
						{#snippet children(control)}
							<Input.Root {...control} type="tel" placeholder="+54 11 4567-8901" />
						{/snippet}
					</Field.Root>
					<Field.Root label="Address">
						{#snippet children(control)}
							<Input.Root {...control} placeholder="Av. Corrientes 1234, CABA" />
						{/snippet}
					</Field.Root>
				</Dialog.Body>
				<Dialog.Footer>
					<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
					<Dialog.Close class={buttonVariants({})}>Save supplier</Dialog.Close>
				</Dialog.Footer>
			</form>
		</Dialog.Content>
	</Dialog.Root>

	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Rename the record</Dialog.Trigger
		>
		<Dialog.Content>
			<Dialog.Header>
				<Dialog.Title>Rename the record</Dialog.Title>
			</Dialog.Header>
			<Dialog.Body>
				<Field.Root label="Record name">
					{#snippet children(control)}
						<Input.Root {...control} placeholder="HC-00012" />
					{/snippet}
				</Field.Root>
			</Dialog.Body>
			<Dialog.Footer>
				<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
				<Dialog.Close class={buttonVariants({})}>Save name</Dialog.Close>
			</Dialog.Footer>
		</Dialog.Content>
	</Dialog.Root>

	<Drawer.Root side="bottom">
		<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Assign a patient</Drawer.Trigger>
		<Drawer.Content side="bottom">
			<Drawer.Header>
				<Drawer.Title>Assign a patient</Drawer.Title>
				<Drawer.Description>The visit goes on the patient's record.</Drawer.Description>
			</Drawer.Header>
			<Drawer.Body>
				<Field.Root label="Patient">
					{#snippet children(control)}
						<Input.Root {...control} bind:value={query} placeholder="Name" />
					{/snippet}
				</Field.Root>
				<ul class="text-body flex flex-col gap-2" data-testid="patients">
					{#each found as patient (patient.record)}
						<li class="flex justify-between">
							<span>{patient.name}</span><span class="text-ink-muted">{patient.record}</span>
						</li>
					{/each}
				</ul>
			</Drawer.Body>
			<Drawer.Footer>
				<Drawer.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Drawer.Close>
				<Drawer.Close class={buttonVariants({})}>Assign</Drawer.Close>
			</Drawer.Footer>
		</Drawer.Content>
	</Drawer.Root>

	<!-- Low on the page, where the keyboard would cover what opens under them. -->
	<div class="flex w-full flex-col items-start gap-4 pt-[12rem]">
		<Combobox.Root class="w-64" aria-label="Doctor" placeholder="Search a doctor">
			{#each patients.slice(0, 12) as patient (patient.record)}
				<Combobox.Item id={patient.record}>Dr. {patient.name}</Combobox.Item>
			{/each}
		</Combobox.Root>
		<Popover.Root>
			<Popover.Trigger class={buttonVariants({ variant: 'outline' })}>Add a note</Popover.Trigger>
			<Popover.Content aria-label="Add a note">
				<Field.Root label="Note">
					{#snippet children(control)}
						<Input.Root {...control} placeholder="Llamar el lunes" />
					{/snippet}
				</Field.Root>
				<Button.Root>Save note</Button.Root>
			</Popover.Content>
		</Popover.Root>
	</div>
</main>
