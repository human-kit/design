<script lang="ts">
	import { onMount } from 'svelte';
	import * as Menubar from '@registry/ui/menubar';
	import * as Avatar from '@registry/ui/avatar';
	import NotePen from '@lucide/svelte/icons/square-pen';
	import Printer from '@lucide/svelte/icons/printer';
	import Share from '@lucide/svelte/icons/share';
	import Mail from '@lucide/svelte/icons/mail';
	import Link from '@lucide/svelte/icons/link';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Image from '@lucide/svelte/icons/image';

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
	// The panels are portaled to <body>: the glass flag goes on <html>.
	onMount(() => {
		document.documentElement.dataset.material = 'glass';
		return () => delete document.documentElement.dataset.material;
	});

	let photos = $state(true);
	let summaries = $state(true);
	let order = $state('date');
	let last = $state('');

	const notes = [
		{
			day: 18,
			patient: 'Camila Benítez',
			doctor: 'Lucía Fernández',
			text: 'Single blastocyst transferred. Blood test on the 29th.',
			photo: true
		},
		{
			day: 17,
			patient: 'Agustina Ríos',
			doctor: 'Martín Sosa',
			text: 'Day four: five embryos compacting, two early blastocysts.',
			photo: true
		},
		{
			day: 15,
			patient: 'Rocío Medina',
			doctor: 'Lucía Fernández',
			text: 'Follicles at 14 mm. Same dose until Thursday.',
			photo: false
		},
		{
			day: 12,
			patient: 'Sofía Peralta',
			doctor: 'Julieta Acosta',
			text: 'Consent signed. Medication schedule sent.',
			photo: false
		}
	];
	const sorted = $derived(
		[...notes].sort((a, b) =>
			order === 'date'
				? b.day - a.day
				: order === 'patient'
					? a.patient.localeCompare(b.patient)
					: a.doctor.localeCompare(b.doctor)
		)
	);
</script>

<main
	data-material="glass"
	class="text-body text-ink mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-3 px-3 py-3 sm:py-8"
	data-hydrated={hydrated || undefined}
>
	<div class="flex items-center justify-between gap-3 px-1">
		<a class="text-ink-muted py-1" href="/lab/new">← All</a>
		<span class="text-small text-ink-muted" aria-live="polite">{last}</span>
	</div>
	<div class="bg-surface overflow-clip rounded-2xl shadow-lg">
		<div class="border-line flex items-center gap-3 border-b px-2 py-1.5">
			<Menubar.Root aria-label="Medical record">
				<Menubar.Menu value="record">
					<Menubar.Trigger>Record</Menubar.Trigger>
					<Menubar.Content>
						<Menubar.Item icon={NotePen} shortcut="Ctrl N" onAction={() => (last = 'New note')}
							>New note</Menubar.Item
						>
						<Menubar.Item
							icon={Printer}
							shortcut="Ctrl P"
							onAction={() => (last = 'Sent to the printer')}>Print</Menubar.Item
						>
						<Menubar.SubmenuRoot>
							<Menubar.SubmenuTrigger icon={Share}>Share</Menubar.SubmenuTrigger>
							<Menubar.Content>
								<Menubar.Item icon={Mail} onAction={() => (last = 'Email ready')}
									>By email</Menubar.Item
								>
								<Menubar.Item icon={Link} onAction={() => (last = 'Link copied')}
									>Copy the link</Menubar.Item
								>
							</Menubar.Content>
						</Menubar.SubmenuRoot>
						<Menubar.Separator />
						<Menubar.Item icon={Trash} intent="danger" onAction={() => (last = 'Deleted')}
							>Delete</Menubar.Item
						>
					</Menubar.Content>
				</Menubar.Menu>
				<Menubar.Menu value="view">
					<Menubar.Trigger>View</Menubar.Trigger>
					<Menubar.Content>
						<Menubar.CheckboxItem bind:checked={photos}>Photos</Menubar.CheckboxItem>
						<Menubar.CheckboxItem bind:checked={summaries}>Summaries</Menubar.CheckboxItem>
					</Menubar.Content>
				</Menubar.Menu>
				<Menubar.Menu value="sort">
					<Menubar.Trigger>Sort</Menubar.Trigger>
					<Menubar.Content>
						<Menubar.RadioGroup bind:value={order}>
							<Menubar.RadioItem value="date">By date</Menubar.RadioItem>
							<Menubar.RadioItem value="patient">By patient</Menubar.RadioItem>
							<Menubar.RadioItem value="doctor">By doctor</Menubar.RadioItem>
						</Menubar.RadioGroup>
					</Menubar.Content>
				</Menubar.Menu>
			</Menubar.Root>
			<h1 class="text-small text-ink-muted ml-auto truncate pe-1">December notes</h1>
		</div>
		<ul class="divide-line divide-y">
			{#each sorted as note (note.patient)}
				<li class="flex items-start gap-3 px-3 py-3 sm:px-4">
					<Avatar.Root name={note.patient} decorative />
					<div class="min-w-0 flex-1">
						<div class="flex items-baseline justify-between gap-2">
							<span class="truncate font-medium">{note.patient}</span>
							<span class="text-small text-ink-muted shrink-0 tabular-nums">{note.day} Dec</span>
						</div>
						{#if summaries}<p class="text-ink-muted">{note.text}</p>{/if}
						<p class="text-small text-ink-subtle">{note.doctor}</p>
					</div>
					{#if photos && note.photo}
						<span
							class="bg-ink/6 text-ink-muted grid size-11 shrink-0 place-items-center rounded-lg"
						>
							<Image class="size-4" aria-label="Has a photo" />
						</span>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</main>
