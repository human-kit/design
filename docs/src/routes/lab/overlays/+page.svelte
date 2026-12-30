<!--
	A fixture for the end-to-end tests, not a page of the docs: every floating part opened from
	inside a modal (a dialog and a drawer). A modal hides what is outside it; a panel that one of
	its fields opens is portalled outside it, yet must stay reachable and must not close it.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';
	import * as Combobox from '@registry/ui/combobox';
	import * as DatePicker from '@registry/ui/date-picker';
	import * as DateRangePicker from '@registry/ui/date-range-picker';
	import * as Dialog from '@registry/ui/dialog';
	import * as Drawer from '@registry/ui/drawer';
	import * as Menu from '@registry/ui/menu';
	import * as Popover from '@registry/ui/popover';
	import * as Select from '@registry/ui/select';
	import * as TimePicker from '@registry/ui/time-picker';
	import * as Tooltip from '@registry/ui/tooltip';

	const currencies = [
		{ id: 'ars', label: 'Argentine peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];
	const doctors = [
		{ id: 'ramirez', name: 'Dr. Ana Ramírez' },
		{ id: 'ortega', name: 'Dr. Luis Ortega' }
	];

	let currency = $state<string | number | null>('ars');
	let doctor = $state<string | number | null | (string | number)[]>(null);
	let action = $state('none');
	let drawerCurrency = $state<string | number | null>('ars');
	let print = $state<HTMLButtonElement | null>(null);
	// The tests wait for it: a click before hydration opens nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex gap-4 p-8" data-hydrated={hydrated || undefined}>
	<Dialog.Root>
		<Dialog.Trigger class={buttonVariants({})}>Open dialog</Dialog.Trigger>
		<Dialog.Content>
			<Dialog.Header>
				<Dialog.Title>Overlays in a dialog</Dialog.Title>
			</Dialog.Header>
			<Dialog.Body>
				<Select.Root bind:value={currency} items={currencies}>
					<Select.Label>Currency</Select.Label>
					<Select.Trigger />
					<Select.Content>
						{#each currencies as item (item.id)}
							<Select.Item id={item.id}>{item.label}</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>

				<Combobox.Root aria-label="Doctor" placeholder="Search a doctor" bind:value={doctor}>
					{#each doctors as item (item.id)}
						<Combobox.Item id={item.id}>{item.name}</Combobox.Item>
					{/each}
				</Combobox.Root>

				<Menu.Root>
					<Menu.Trigger variant="outline">Actions</Menu.Trigger>
					<Menu.Content>
						<Menu.Item onAction={() => (action = 'edit')}>Edit</Menu.Item>
					</Menu.Content>
				</Menu.Root>

				<Popover.Root>
					<Popover.Trigger>Adjust dose</Popover.Trigger>
					<Popover.Content>
						<Popover.Header>
							<Popover.Title>Daily dose</Popover.Title>
						</Popover.Header>
						<Button.Root>Save dose</Button.Root>
					</Popover.Content>
				</Popover.Root>

				<DatePicker.Root aria-label="Appointment day" />
				<DateRangePicker.Root aria-label="Treatment dates" />
				<TimePicker.Root aria-label="Appointment time" />

				<Button.Root variant="outline" bind:element={print}>Print</Button.Root>
				<Tooltip.Root anchor={print} text="Print the prescription" />

				<p data-testid="state">{currency} {doctor ?? 'none'} {action}</p>
			</Dialog.Body>
		</Dialog.Content>
	</Dialog.Root>

	<!-- A side panel and nothing else, from each side: how it travels on touch. -->
	{#each ['right', 'left'] as const as side (side)}
		<Drawer.Root {side}>
			<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Drawer {side}</Drawer.Trigger>
			<Drawer.Content {side}>
				<Drawer.Header>
					<Drawer.Title>From the {side}</Drawer.Title>
				</Drawer.Header>
			</Drawer.Content>
		</Drawer.Root>
	{/each}

	<Drawer.Root side="right">
		<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Open drawer</Drawer.Trigger>
		<Drawer.Content side="right">
			<Drawer.Header>
				<Drawer.Title>Overlays in a drawer</Drawer.Title>
			</Drawer.Header>
			<Drawer.Body>
				<Select.Root bind:value={drawerCurrency} items={currencies}>
					<Select.Label>Drawer currency</Select.Label>
					<Select.Trigger />
					<Select.Content>
						{#each currencies as item (item.id)}
							<Select.Item id={item.id}>{item.label}</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
				<p data-testid="drawer-state">{drawerCurrency}</p>
			</Drawer.Body>
		</Drawer.Content>
	</Drawer.Root>
</main>
