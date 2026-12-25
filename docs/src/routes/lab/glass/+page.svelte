<!--
	A lab to pick the glass of the kit on a phone: the same real parts over the same backdrops, one
	kind at a time. The kind and the flags go on <html>, since overlays are portalled to <body>.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import Copy from '@lucide/svelte/icons/copy';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Printer from '@lucide/svelte/icons/printer';
	import Trash from '@lucide/svelte/icons/trash-2';
	import * as Button from '@registry/ui/button';
	import * as Combobox from '@registry/ui/combobox';
	import * as CommandPalette from '@registry/ui/command-palette';
	import * as DatePicker from '@registry/ui/date-picker';
	import * as DateRangePicker from '@registry/ui/date-range-picker';
	import * as TimePicker from '@registry/ui/time-picker';
	import * as Tooltip from '@registry/ui/tooltip';
	import { buttonVariants } from '@registry/ui/button';
	import * as Dialog from '@registry/ui/dialog';
	import * as Drawer from '@registry/ui/drawer';
	import * as Menu from '@registry/ui/menu';
	import * as Popover from '@registry/ui/popover';
	import * as Select from '@registry/ui/select';
	import * as Toast from '@registry/ui/toast';
	import { type ToastManager } from '@registry/ui/toast';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import Backdrop from './backdrop.svelte';
	import { kinds, type Kind } from './kinds';
	import './glass.css';

	const backdrops = [
		{ id: 'colour', name: 'Colour' },
		{ id: 'text', name: 'Text' },
		{ id: 'plain', name: 'Plain' }
	] as const;

	const asked = <T extends string>(name: string, list: readonly { id: T }[]) =>
		list.find((entry) => entry.id === page.url.searchParams.get(name))?.id ?? list[0].id;

	let kind = $state<Kind>(asked('kind', kinds));
	let backdrop = $state(asked('backdrop', backdrops));
	let dark = $state(false);
	let squircle = $state(false);
	let pill = $state(false);
	let clinic = $state<string | number | null>('palermo');
	let manager = $state<ToastManager>();
	// Where toasts stand, to try both on a phone (`?toasts=top`).
	let toasts = $state<'bottom' | 'top'>('bottom');
	onMount(() => {
		if (new URLSearchParams(location.search).get('toasts') === 'top') toasts = 'top';
	});
	let palette = $state(false);
	let print = $state<HTMLButtonElement | null>(null);
	let mounted = $state(false);

	const current = $derived(kinds.find((entry) => entry.id === kind)!);

	const doctors = [
		{ id: 'ramirez', name: 'Dra. Ana Ramírez' },
		{ id: 'ortega', name: 'Dr. Luis Ortega' },
		{ id: 'castro', name: 'Dra. Marta Castro' }
	];

	const clinics = [
		{ id: 'palermo', label: 'Palermo' },
		{ id: 'belgrano', label: 'Belgrano' },
		{ id: 'cordoba', label: 'Córdoba' },
		{ id: 'rosario', label: 'Rosario' },
		{ id: 'mendoza', label: 'Mendoza' }
	];

	onMount(() => {
		const html = document.documentElement;
		const names = ['data-material', 'data-glass', 'data-glass-lab', 'data-corners', 'data-shape'];
		const before = names.map((name) => html.getAttribute(name));
		const wasDark = html.classList.contains('dark');
		dark = wasDark;
		squircle = html.getAttribute('data-corners') === 'squircle';
		pill = html.getAttribute('data-shape') === 'pill';
		html.setAttribute('data-material', 'glass');
		mounted = true;
		return () => {
			names.forEach((name, index) => {
				const value = before[index];
				if (value === null) html.removeAttribute(name);
				else html.setAttribute(name, value);
			});
			html.classList.toggle('dark', wasDark);
		};
	});

	$effect(() => {
		if (!mounted) return;
		const html = document.documentElement;
		// The old look is Material's markup with the old values over it.
		html.setAttribute('data-glass', kind === 'old' ? 'material' : kind);
		html.setAttribute('data-glass-lab', kind);
		html.classList.toggle('dark', dark);
		if (squircle) html.setAttribute('data-corners', 'squircle');
		else html.removeAttribute('data-corners');
		if (pill) html.setAttribute('data-shape', 'pill');
		else html.removeAttribute('data-shape');
	});

	const notes = [
		{ title: 'Results ready', description: 'Embryo report of Sofía Acosta, 5 blastocysts.' },
		{ title: 'Payment received', description: 'Invoice 1043, Martín Gómez.' },
		{ title: 'Transfer booked', description: 'Thursday 14 at 9:30, with Dr. Ramírez.' }
	];

	function toast(count: number) {
		for (const note of notes.slice(-count)) manager?.add({ type: 'success', timeout: 0, ...note });
	}

	const commands = [
		{ id: 'new', label: 'New appointment', onSelect: () => {} },
		{ id: 'patients', label: 'Find a patient', onSelect: () => {} },
		{ id: 'lab', label: 'Laboratory cultures', onSelect: () => {} }
	];
</script>

<svelte:head>
	<title>Glass lab</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet picker()}
	<div class="grid grid-cols-4 gap-1" role="radiogroup" aria-label="Kind of glass">
		{#each kinds as entry (entry.id)}
			<button
				type="button"
				role="radio"
				aria-checked={kind === entry.id}
				class="text-ink aria-checked:bg-ink aria-checked:text-surface bg-ink/6 h-8 cursor-pointer rounded-[var(--control-radius,0.5rem)] text-[0.8125rem] font-medium"
				onclick={() => (kind = entry.id)}>{entry.name}</button
			>
		{/each}
	</div>
{/snippet}

{#snippet stacked()}
	<div class="flex flex-col items-stretch gap-2">
		<Select.Root items={clinics} aria-label="Clinic" placeholder="Clinic">
			<Select.Trigger data-open="stack-select" />
			<Select.Content sheetTitle="Clinic">
				{#each clinics as item (item.id)}
					<Select.Item id={item.id}>{item.label}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
		<Combobox.Root aria-label="Doctor" placeholder="Search a doctor">
			{#each doctors as doctor (doctor.id)}
				<Combobox.Item id={doctor.id}>{doctor.name}</Combobox.Item>
			{/each}
		</Combobox.Root>
		<DatePicker.Root aria-label="Appointment day" />
		<TimePicker.Root aria-label="Appointment time" />
		<Popover.Root>
			<Popover.Trigger variant="outline" data-open="stack-popover">Popover</Popover.Trigger>
			<Popover.Content placement="bottom-start">
				<Popover.Header>
					<Popover.Title>Transfer day</Popover.Title>
					<Popover.Description>Day 5 blastocyst, graded 4AA.</Popover.Description>
				</Popover.Header>
			</Popover.Content>
		</Popover.Root>
		<Button.Root variant="outline" data-open="stack-toast" onclick={() => toast(3)}>
			3 toasts
		</Button.Root>
		<Dialog.Root>
			<Dialog.Trigger class={buttonVariants({ variant: 'outline' })} data-open="stack-dialog">
				Another dialog
			</Dialog.Trigger>
			<Dialog.Content size="sm">
				<Dialog.Header>
					<Dialog.Title>Confirm the time?</Dialog.Title>
					<Dialog.Description>Lucía Fernández gets a message with it.</Dialog.Description>
				</Dialog.Header>
				<Dialog.Footer>
					<Dialog.Close class={buttonVariants({})}>Confirm</Dialog.Close>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
		<Drawer.Root side="bottom">
			<Drawer.Trigger class={buttonVariants({ variant: 'outline' })} data-open="stack-drawer">
				Another sheet
			</Drawer.Trigger>
			<Drawer.Content side="bottom">
				<Drawer.Header>
					<Drawer.Title>Notes</Drawer.Title>
					<Drawer.Description>A sheet over what opened it.</Drawer.Description>
				</Drawer.Header>
				<Drawer.Footer>
					<Drawer.Close class={buttonVariants({})}>Done</Drawer.Close>
				</Drawer.Footer>
			</Drawer.Content>
		</Drawer.Root>
	</div>
{/snippet}

<Toast.Provider bind:manager closeLabel="Close" position={toasts}>
	<CommandPalette.Root bind:open={palette} items={commands} />
	<main
		id="main"
		class="min-h-dvh pb-24"
		data-material="glass"
		data-glass={kind === 'old' ? undefined : kind}
		data-ready={mounted || undefined}
	>
		<Backdrop variant={backdrop} />

		<!-- Solid on purpose: the picker is read while the glass changes, and costs no blur. -->
		<header class="bg-surface border-line sticky top-0 z-30 border-b">
			<div class="mx-auto flex max-w-xl flex-col gap-1.5 px-3 pt-2 pb-2">
				{@render picker()}
				<p class="text-ink-muted truncate text-[0.8125rem]" aria-live="polite">{current.line}</p>
			</div>
		</header>

		<div class="mx-auto flex max-w-xl flex-col gap-3 px-4 py-3">
			<h1 class="sr-only">Glass lab</h1>

			<div class="bg-surface flex flex-col gap-2 rounded-xl p-2 shadow-sm">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<ToggleGroup.Root
						variant="segment"
						size="sm"
						selectionMode="single"
						disallowEmptySelection
						value={[backdrop]}
						onChange={(value) => (backdrop = [...value][0] as typeof backdrop)}
						aria-label="Backdrop"
					>
						{#each backdrops as entry (entry.id)}
							<ToggleGroup.Item value={entry.id}>{entry.name}</ToggleGroup.Item>
						{/each}
					</ToggleGroup.Root>
					<Button.Root size="sm" variant="outline" onclick={() => (dark = !dark)}>
						{dark ? 'Light' : 'Dark'}
					</Button.Root>
				</div>
				<div class="flex items-center justify-between gap-2">
					<span class="text-label text-ink-muted">Toasts appear at the</span>
					<ToggleGroup.Root
						variant="segment"
						size="sm"
						selectionMode="single"
						disallowEmptySelection
						value={[toasts]}
						onChange={(value) => (toasts = [...value][0] as typeof toasts)}
						aria-label="Where toasts appear"
					>
						<ToggleGroup.Item value="bottom">Bottom</ToggleGroup.Item>
						<ToggleGroup.Item value="top">Top</ToggleGroup.Item>
					</ToggleGroup.Root>
				</div>
				<div class="grid grid-cols-3 gap-2">
					<Menu.Root>
						<Menu.Trigger variant="outline" data-open="menu">Menu</Menu.Trigger>
						<Menu.Content placement="bottom-start">
							<Menu.Item icon={Pencil} shortcut="E">Edit visit</Menu.Item>
							<Menu.Item icon={Copy} shortcut="Ctrl D">Duplicate</Menu.Item>
							<Menu.Item icon={Printer}>Print summary</Menu.Item>
							<Menu.SubmenuRoot>
								<Menu.SubmenuTrigger>Send to</Menu.SubmenuTrigger>
								<Menu.Content>
									<Menu.Item>The patient</Menu.Item>
									<Menu.Item>The insurer</Menu.Item>
									<Menu.Item>The doctor</Menu.Item>
								</Menu.Content>
							</Menu.SubmenuRoot>
							<Menu.Separator />
							<Menu.Item icon={Trash} intent="danger">Cancel visit</Menu.Item>
						</Menu.Content>
					</Menu.Root>

					<Select.Root bind:value={clinic} items={clinics} aria-label="Clinic">
						<Select.Trigger data-open="select" />
						<Select.Content sheetTitle="Clinic">
							{#each clinics as item (item.id)}
								<Select.Item id={item.id}>{item.label}</Select.Item>
							{/each}
						</Select.Content>
					</Select.Root>

					<Dialog.Root>
						<Dialog.Trigger class={buttonVariants({ variant: 'outline' })} data-open="dialog">
							Dialog
						</Dialog.Trigger>
						<Dialog.Content size="sm">
							<Dialog.Header>
								<Dialog.Title>Close the cycle?</Dialog.Title>
								<Dialog.Description>
									The cycle of Lucía Fernández moves to the archive. Its results stay in her record.
								</Dialog.Description>
							</Dialog.Header>
							<Dialog.Footer>
								<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
								<Dialog.Close class={buttonVariants({})}>Close the cycle</Dialog.Close>
							</Dialog.Footer>
						</Dialog.Content>
					</Dialog.Root>

					<Popover.Root>
						<Popover.Trigger variant="outline" data-open="popover">Popover</Popover.Trigger>
						<Popover.Content placement="bottom-start">
							<Popover.Header>
								<Popover.Title>Transfer day</Popover.Title>
								<Popover.Description>
									Day 5 blastocyst, graded 4AA. Arrive 30 minutes early, with a full bladder.
								</Popover.Description>
							</Popover.Header>
						</Popover.Content>
					</Popover.Root>

					<Button.Root variant="outline" data-open="toast" onclick={() => toast(1)}
						>Toast</Button.Root
					>

					<Drawer.Root side="bottom">
						<Drawer.Trigger class={buttonVariants({ variant: 'outline' })} data-open="drawer">
							Drawer
						</Drawer.Trigger>
						<Drawer.Content side="bottom">
							<Drawer.Header>
								<Drawer.Title>Compare here</Drawer.Title>
								<Drawer.Description>{current.line} Drag the sheet down to close.</Drawer.Description
								>
							</Drawer.Header>
							<!-- The picker inside a sheet: the glass changes under the finger. -->
							<Drawer.Body>{@render picker()}</Drawer.Body>
							<Drawer.Footer>
								<Drawer.Close class={buttonVariants({})}>Done</Drawer.Close>
							</Drawer.Footer>
						</Drawer.Content>
					</Drawer.Root>
					<Button.Root variant="outline" data-open="toasts" onclick={() => toast(3)}>
						3 toasts
					</Button.Root>

					<Dialog.Root>
						<Dialog.Trigger
							class={buttonVariants({ variant: 'outline' })}
							data-open="dialog-select"
						>
							Stacked
						</Dialog.Trigger>
						<Dialog.Content size="sm">
							<Dialog.Header>
								<Dialog.Title>Book a transfer</Dialog.Title>
								<Dialog.Description>Everything here opens over this dialog.</Dialog.Description>
							</Dialog.Header>
							<Dialog.Body>{@render stacked()}</Dialog.Body>
							<Dialog.Footer>
								<Dialog.Close class={buttonVariants({})}>Done</Dialog.Close>
							</Dialog.Footer>
						</Dialog.Content>
					</Dialog.Root>

					<Drawer.Root side="bottom">
						<Drawer.Trigger class={buttonVariants({ variant: 'outline' })} data-open="drawer-stack">
							In sheet
						</Drawer.Trigger>
						<Drawer.Content side="bottom">
							<Drawer.Header>
								<Drawer.Title>Book a transfer</Drawer.Title>
								<Drawer.Description>Everything here opens over this sheet.</Drawer.Description>
							</Drawer.Header>
							<Drawer.Body>{@render stacked()}</Drawer.Body>
							<Drawer.Footer>
								<Drawer.Close class={buttonVariants({})}>Done</Drawer.Close>
							</Drawer.Footer>
						</Drawer.Content>
					</Drawer.Root>

					<Button.Root variant="outline" data-open="palette" onclick={() => (palette = true)}>
						Search
					</Button.Root>

					<Button.Root
						variant="outline"
						data-open="tooltip"
						aria-label="Print"
						bind:element={print}
					>
						<Printer />
					</Button.Root>
					<Tooltip.Root anchor={print} text="Print the prescription" />
				</div>
				<Combobox.Root class="w-full" aria-label="Doctor" placeholder="Search a doctor">
					{#each doctors as doctor (doctor.id)}
						<Combobox.Item id={doctor.id}>{doctor.name}</Combobox.Item>
					{/each}
				</Combobox.Root>
				<div class="flex flex-wrap gap-2">
					<DatePicker.Root aria-label="Appointment day" class="w-40" />
					<TimePicker.Root aria-label="Appointment time" class="w-32" />
					<DateRangePicker.Root aria-label="Treatment dates" class="w-full" />
				</div>
			</div>

			<!-- The same surface as a menu's, always in sight. -->
			<section
				aria-label="Sample"
				data-sample
				class="bg-overlay glass text-body text-ink mt-2 flex flex-col rounded-[var(--panel-radius,0.75rem)] p-[var(--overlay-px,0.75rem)] shadow-lg"
			>
				<h2 class="font-semibold">{current.name}</h2>
				<p>Lucía Fernández, day 5 blastocyst, graded 4AA.</p>
				<p class="text-ink-muted">Sanatorio Güemes, Buenos Aires · Thursday 14, 9:30</p>
				<div class="border-line my-2 border-t"></div>
				<p class="flex items-center gap-2 py-1"><Pencil class="size-4" />Edit visit</p>
				<p class="flex items-center gap-2 py-1">
					<Copy class="size-4" />Duplicate
					<span class="text-ink-muted ms-auto">⌘D</span>
				</p>
				<div class="border-line my-1 border-t"></div>
				<p class="text-danger-ink flex items-center gap-2 py-1">
					<Trash class="size-4" />Cancel visit
				</p>
			</section>

			<!-- Below the fold of a phone: the bottom of the screen is left to the sheets. -->
			<div class="bg-surface mt-96 flex flex-col gap-2 rounded-xl p-3 shadow-sm">
				<div class="flex gap-2">
					<Button.Root
						size="sm"
						variant={squircle ? 'default' : 'outline'}
						aria-pressed={squircle}
						onclick={() => (squircle = !squircle)}>Squircle</Button.Root
					>
					<Button.Root
						size="sm"
						variant={pill ? 'default' : 'outline'}
						aria-pressed={pill}
						onclick={() => (pill = !pill)}>Pill</Button.Root
					>
				</div>
			</div>
		</div>
	</main>
</Toast.Provider>
