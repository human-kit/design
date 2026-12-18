<!--
	A fixture for the end-to-end tests, not a page of the docs: the overlays that change form on a
	phone, each in its `auto` form and forced the other way. Under a mouse `auto` is a popover or a
	centred dialog; on a phone it is a sheet.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import Copy from '@lucide/svelte/icons/copy';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Share from '@lucide/svelte/icons/share-2';
	import Trash from '@lucide/svelte/icons/trash-2';
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';
	import * as Dialog from '@registry/ui/dialog';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import * as Menu from '@registry/ui/menu';
	import * as Popover from '@registry/ui/popover';
	import * as Select from '@registry/ui/select';

	const provinces = [
		{ id: 'caba', label: 'Ciudad de Buenos Aires' },
		{ id: 'cordoba', label: 'Córdoba' },
		{ id: 'mendoza', label: 'Mendoza' },
		{ id: 'santa-fe', label: 'Santa Fe' }
	];

	let province = $state<string | number | null>('caba');
	let forcedProvince = $state<string | number | null>('cordoba');
	let action = $state('none');
	let formOpen = $state(false);
	let name = $state('');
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
	<p data-testid="action">Last action: {action}</p>

	<div class="flex flex-wrap gap-2">
		<Menu.Root>
			<Menu.Trigger>Appointment</Menu.Trigger>
			<Menu.Content>
				<Menu.Group>
					<Menu.GroupLabel>Turno</Menu.GroupLabel>
					<Menu.Item icon={Pencil} shortcut="E" onAction={() => (action = 'edit')}>Edit</Menu.Item>
					<Menu.Item icon={Copy} onAction={() => (action = 'duplicate')}>Duplicate</Menu.Item>
				</Menu.Group>
				<Menu.SubmenuRoot>
					<Menu.SubmenuTrigger icon={Share}>Send to</Menu.SubmenuTrigger>
					<Menu.Content>
						<Menu.Item onAction={() => (action = 'send-rosario')}>Sede Rosario</Menu.Item>
						<Menu.Item onAction={() => (action = 'send-cordoba')}>Sede Córdoba</Menu.Item>
					</Menu.Content>
				</Menu.SubmenuRoot>
				<Menu.Separator />
				<Menu.Item icon={Trash} intent="danger" onAction={() => (action = 'delete')}>
					Delete
				</Menu.Item>
			</Menu.Content>
		</Menu.Root>

		<Menu.Root>
			<Menu.Trigger>Forced popover</Menu.Trigger>
			<Menu.Content presentation="popover">
				<Menu.Item onAction={() => (action = 'popover-edit')}>Edit</Menu.Item>
				<Menu.Item onAction={() => (action = 'popover-print')}>Print</Menu.Item>
			</Menu.Content>
		</Menu.Root>

		<Menu.Root>
			<Menu.Trigger>Forced sheet</Menu.Trigger>
			<Menu.Content presentation="sheet">
				<Menu.Item onAction={() => (action = 'sheet-edit')}>Edit</Menu.Item>
				<Menu.Item onAction={() => (action = 'sheet-print')}>Print</Menu.Item>
			</Menu.Content>
		</Menu.Root>
	</div>

	<Menu.Root>
		<Menu.ContextTrigger
			class="border-line text-ink-muted rounded-[var(--panel-radius,0.75rem)] border border-dashed p-4"
			data-testid="context-surface"
		>
			Patient card: right click or long press
		</Menu.ContextTrigger>
		<Menu.Content>
			<Menu.Item onAction={() => (action = 'context-open')}>Open record</Menu.Item>
			<Menu.Item onAction={() => (action = 'context-copy')}>Copy DNI</Menu.Item>
		</Menu.Content>
	</Menu.Root>

	<div class="flex flex-wrap gap-4">
		<Select.Root bind:value={province} items={provinces} class="w-56">
			<Select.Label>Province</Select.Label>
			<Select.Trigger />
			<Select.Content>
				{#each provinces as item (item.id)}
					<Select.Item id={item.id}>{item.label}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>

		<Select.Root bind:value={forcedProvince} items={provinces} class="w-56">
			<Select.Label>Billing province</Select.Label>
			<Select.Trigger />
			<Select.Content presentation="popover">
				{#each provinces as item (item.id)}
					<Select.Item id={item.id}>{item.label}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	</div>

	<div class="flex flex-wrap gap-2">
		<Popover.Root>
			<Popover.Trigger>Coverage</Popover.Trigger>
			<Popover.Content>
				<Popover.Header>
					<Popover.Title>OSDE 310</Popover.Title>
					<Popover.Description>Valid until 31/03/2027. Copay waived.</Popover.Description>
				</Popover.Header>
				<Button.Root variant="outline" onclick={() => (action = 'coverage')}>
					See the plan
				</Button.Root>
			</Popover.Content>
		</Popover.Root>

		<Popover.Root>
			<Popover.Trigger>Coverage popover</Popover.Trigger>
			<Popover.Content presentation="popover">
				<Popover.Header>
					<Popover.Title>Swiss Medical SMG20</Popover.Title>
				</Popover.Header>
				<Button.Root variant="outline">See the plan</Button.Root>
			</Popover.Content>
		</Popover.Root>
	</div>

	<div class="flex flex-wrap gap-2">
		<Dialog.Root bind:open={formOpen}>
			<Dialog.Trigger class={buttonVariants({})}>New patient</Dialog.Trigger>
			<Dialog.Content>
				<Dialog.Header>
					<Dialog.Title>New patient</Dialog.Title>
					<Dialog.Description>It shows up on the waiting list right away.</Dialog.Description>
				</Dialog.Header>
				<Dialog.Body>
					<Field.Root label="Full name">
						{#snippet children(control)}
							<Input.Root {...control} bind:value={name} placeholder="Lucía Fernández" />
						{/snippet}
					</Field.Root>
				</Dialog.Body>
				<Dialog.Footer>
					<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
					<Button.Root
						onclick={() => {
							action = 'save';
							formOpen = false;
						}}>Save patient</Button.Root
					>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>

		<Dialog.Root>
			<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Centred dialog</Dialog.Trigger>
			<Dialog.Content presentation="dialog">
				<Dialog.Header>
					<Dialog.Title>Centred on every screen</Dialog.Title>
				</Dialog.Header>
				<Dialog.Footer>
					<Dialog.Close class={buttonVariants({})}>Done</Dialog.Close>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>

		<Dialog.Root>
			<Dialog.Trigger class={buttonVariants({ variant: 'outline', intent: 'danger' })}>
				Cancel appointment
			</Dialog.Trigger>
			<Dialog.Content role="alertdialog" showCloseButton={false}>
				<Dialog.Header>
					<Dialog.Title>Cancel the appointment?</Dialog.Title>
					<Dialog.Description>
						Lucía Fernández gets a message that her Tuesday 10:30 slot is free.
					</Dialog.Description>
				</Dialog.Header>
				<Dialog.Footer>
					<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Keep it</Dialog.Close>
					<Dialog.Close
						class={buttonVariants({ intent: 'danger' })}
						onclick={() => (action = 'cancelled')}>Cancel appointment</Dialog.Close
					>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	</div>
</main>
