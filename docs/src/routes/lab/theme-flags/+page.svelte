<!--
	A fixture for the end-to-end tests and the screenshots of the theme flags, not a page of the
	docs: the parts each flag changes, side by side, and the floating ones open over the landing's
	plate and over an image. The flags are set on <html> (the docs' header, or a test).
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import Bold from '@lucide/svelte/icons/bold';
	import Copy from '@lucide/svelte/icons/copy';
	import Italic from '@lucide/svelte/icons/italic';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Plus from '@lucide/svelte/icons/plus';
	import Printer from '@lucide/svelte/icons/printer';
	import Send from '@lucide/svelte/icons/send';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Underline from '@lucide/svelte/icons/underline';
	import * as Badge from '@registry/ui/badge';
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';
	import * as Dialog from '@registry/ui/dialog';
	import * as Drawer from '@registry/ui/drawer';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import * as Kbd from '@registry/ui/kbd';
	import * as Menu from '@registry/ui/menu';
	import * as NumberField from '@registry/ui/number-field';
	import * as Pagination from '@registry/ui/pagination';
	import * as Popover from '@registry/ui/popover';
	import * as SearchField from '@registry/ui/search-field';
	import * as Select from '@registry/ui/select';
	import * as Textarea from '@registry/ui/textarea';
	import * as Toast from '@registry/ui/toast';
	import { type ToastManager } from '@registry/ui/toast';
	import * as Toggle from '@registry/ui/toggle';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import Plate from '$lib/landing/plate.svelte';

	const clinics = [
		{ id: 'palermo', label: 'Palermo' },
		{ id: 'belgrano', label: 'Belgrano' },
		{ id: 'rosario', label: 'Rosario' }
	];

	let clinic = $state<string | number | null>('palermo');
	let embryos = $state<number | null>(2);
	let page = $state(3);
	let manager = $state<ToastManager>();

	function toasts(count = 3) {
		for (const title of ['Results ready', 'Payment received', 'Transfer booked'].slice(-count))
			manager?.add({
				title,
				description: 'Sofía Acosta, Buenos Aires.',
				timeout: 0,
				data: { action: { label: 'Undo', onClick: () => {} } }
			});
	}
	// The tests wait for it: a click before hydration opens nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});

	// A busy image for the glass to stand on: hard stripes and every hue, the worst a frosted panel
	// meets. Drawn inline, so the page needs no file.
	const busy =
		'data:image/svg+xml,' +
		encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="#f43f5e"/><stop offset=".35" stop-color="#facc15"/><stop offset=".65" stop-color="#22c55e"/><stop offset="1" stop-color="#3b82f6"/></linearGradient><pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="12" height="24" fill="#000"/><rect x="12" width="12" height="24" fill="#fff"/></pattern></defs><rect width="640" height="360" fill="url(#g)"/><rect width="640" height="360" fill="url(#p)" opacity=".55"/><text x="24" y="200" font-family="sans-serif" font-size="96" font-weight="700" fill="#000">Busy 1234</text></svg>`
		);
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<Toast.Provider bind:manager closeLabel="Close" />

<main id="main" class="flex flex-col gap-8 p-6 sm:p-8" data-hydrated={hydrated || undefined}>
	<section class="flex flex-col gap-4" data-showcase="controls">
		<div class="flex flex-wrap items-center gap-2">
			<Button.Root>Save visit</Button.Root>
			<Button.Root variant="outline">Cancel</Button.Root>
			<Button.Root variant="ghost">Skip</Button.Root>
			<Button.Root variant="outline" size="icon" aria-label="Add"><Plus /></Button.Root>
			<Button.Root size="sm" variant="outline">Small</Button.Root>
			<Toggle.Root variant="outline" defaultSelected aria-label="Bold"><Bold /></Toggle.Root>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<ToggleGroup.Root
				variant="segment"
				selectionMode="single"
				disallowEmptySelection
				defaultValue={['day']}
				aria-label="View"
			>
				<ToggleGroup.Item value="day">Day</ToggleGroup.Item>
				<ToggleGroup.Item value="week">Week</ToggleGroup.Item>
				<ToggleGroup.Item value="month">Month</ToggleGroup.Item>
			</ToggleGroup.Root>
			<ToggleGroup.Root variant="outline" selectionMode="multiple" aria-label="Text style">
				<ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
				<ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
				<ToggleGroup.Item value="underline" aria-label="Underline"><Underline /></ToggleGroup.Item>
			</ToggleGroup.Root>
		</div>
		<div class="grid max-w-3xl gap-3 sm:grid-cols-2">
			<Field.Root label="Patient">
				{#snippet children(control)}
					<Input.Root {...control} placeholder="Lucía Fernández" />
				{/snippet}
			</Field.Root>
			<Select.Root bind:value={clinic} items={clinics}>
				<Select.Label>Clinic</Select.Label>
				<Select.Trigger />
				<Select.Content>
					{#each clinics as item (item.id)}
						<Select.Item id={item.id}>{item.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
			<Field.Root label="Embryos to transfer">
				{#snippet children(control)}
					<NumberField.Root {...control} bind:value={embryos} min={1} max={2} />
				{/snippet}
			</Field.Root>
			<SearchField.Root aria-label="Search patients" placeholder="Name or DNI" class="self-end" />
		</div>
		<div class="flex flex-wrap items-center gap-3">
			<Badge.Root tone="green">Approved</Badge.Root>
			<Badge.Root tone="orange">To approve</Badge.Root>
			<Badge.Root variant="outline" tone="blue">Booked</Badge.Root>
			<span class="text-body text-ink-muted">Press <Kbd.Root keys={['Ctrl', 'K']} /> to search</span
			>
		</div>
		<Pagination.Root bind:page count={12} />
	</section>

	<!-- What is taller than one line: under the pill flag it stops at a one-line field's corner. -->
	<section class="flex flex-wrap items-start gap-4" data-showcase="tall">
		<Textarea.Root aria-label="Notes" placeholder="Notes of the visit" class="w-64" />
		{#each ['outline', 'segment'] as const as variant (variant)}
			<ToggleGroup.Root
				{variant}
				orientation="vertical"
				selectionMode="single"
				disallowEmptySelection
				defaultValue={['day']}
				aria-label="View, {variant}"
			>
				<ToggleGroup.Item value="day">Day</ToggleGroup.Item>
				<ToggleGroup.Item value="week">Week</ToggleGroup.Item>
				<ToggleGroup.Item value="month">Month</ToggleGroup.Item>
			</ToggleGroup.Root>
		{/each}
	</section>

	<!-- The triggers sit above the plate, not on it: the menu and the dialog open over the busy
	     page, and no trigger hides a part of it at phone width. -->
	<section class="flex flex-col gap-3" data-showcase="plate">
		<div class="flex flex-wrap gap-2">
			<Menu.Root>
				<Menu.Trigger variant="outline" data-showcase-trigger="menu">Actions</Menu.Trigger>
				<Menu.Content placement="bottom-start">
					<Menu.Item icon={Pencil} shortcut="E">Edit visit</Menu.Item>
					<Menu.Item icon={Copy} shortcut="Ctrl D">Duplicate</Menu.Item>
					<Menu.Item icon={Printer}>Print summary</Menu.Item>
					<Menu.SubmenuRoot>
						<Menu.SubmenuTrigger icon={Send}>Send to</Menu.SubmenuTrigger>
						<Menu.Content>
							<Menu.Item>The patient</Menu.Item>
							<Menu.Item>The insurer</Menu.Item>
						</Menu.Content>
					</Menu.SubmenuRoot>
					<Menu.Separator />
					<Menu.Item icon={Trash} intent="danger">Cancel visit</Menu.Item>
				</Menu.Content>
			</Menu.Root>
			<Dialog.Root>
				<Dialog.Trigger
					class={buttonVariants({ variant: 'outline' })}
					data-showcase-trigger="dialog"
				>
					Close the cycle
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
			<Dialog.Root>
				<Dialog.Trigger
					class={buttonVariants({ variant: 'outline' })}
					data-showcase-trigger="stack"
				>
					Book a visit
				</Dialog.Trigger>
				<Dialog.Content size="sm">
					<Dialog.Header>
						<Dialog.Title>Book a visit</Dialog.Title>
					</Dialog.Header>
					<Dialog.Body>
						<Select.Root items={clinics} aria-label="Clinic of the visit">
							<Select.Trigger data-showcase-trigger="stack-select" />
							<Select.Content>
								{#each clinics as item (item.id)}
									<Select.Item id={item.id}>{item.label}</Select.Item>
								{/each}
							</Select.Content>
						</Select.Root>
						<div class="mt-3 flex gap-2">
							<Button.Root
								variant="outline"
								data-showcase-trigger="stack-toast"
								onclick={() => toasts(1)}>Notify</Button.Root
							>
						</div>
					</Dialog.Body>
				</Dialog.Content>
			</Dialog.Root>
			<Drawer.Root side="bottom">
				<Drawer.Trigger
					class={buttonVariants({ variant: 'outline' })}
					data-showcase-trigger="sheet"
				>
					Cycle notes
				</Drawer.Trigger>
				<Drawer.Content side="bottom">
					<Drawer.Header>
						<Drawer.Title>Cycle notes</Drawer.Title>
					</Drawer.Header>
					<Drawer.Footer>
						<Button.Root data-showcase-trigger="sheet-toast" onclick={() => toasts(1)}>
							Save
						</Button.Root>
					</Drawer.Footer>
				</Drawer.Content>
			</Drawer.Root>
			<Button.Root variant="outline" data-showcase-trigger="toast" onclick={() => toasts(1)}>
				One toast
			</Button.Root>
			<Button.Root variant="outline" data-showcase-trigger="toasts" onclick={() => toasts()}>
				Three toasts
			</Button.Root>
		</div>
		<div class="pointer-events-none" aria-hidden="true" inert><Plate /></div>
	</section>

	<section class="relative max-w-160" data-showcase="image">
		<img src={busy} alt="" class="block aspect-video w-full rounded-xl object-cover" />
		<div class="absolute start-4 top-4">
			<Popover.Root>
				<Popover.Trigger variant="outline" data-showcase-trigger="popover"
					>Over an image</Popover.Trigger
				>
				<Popover.Content placement="bottom-start">
					<Popover.Header>
						<Popover.Title>Transfer day</Popover.Title>
						<Popover.Description>
							Day 5 blastocyst, graded 4AA. The muted words keep 4.5:1 on the glass.
						</Popover.Description>
					</Popover.Header>
				</Popover.Content>
			</Popover.Root>
		</div>
	</section>
</main>
