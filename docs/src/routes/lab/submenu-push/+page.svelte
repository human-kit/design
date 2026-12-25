<!--
	A lab, not a page of the docs: the menus whose submenus are worth trying on a phone, short,
	long, searchable and nested, with the dark theme and glass at hand. The e2e tests use it.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import Copy from '@lucide/svelte/icons/copy';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Share from '@lucide/svelte/icons/share-2';
	import Stethoscope from '@lucide/svelte/icons/stethoscope';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Trash from '@lucide/svelte/icons/trash-2';
	import * as Autocomplete from '@registry/ui/autocomplete';
	import * as Menu from '@registry/ui/menu';
	import * as Switch from '@registry/ui/switch';

	const doctors = [
		'Dra. Lucía Fernández',
		'Dr. Martín Gómez',
		'Dra. Carolina Sosa',
		'Dr. Nicolás Pereyra',
		'Dra. Julieta Romero',
		'Dr. Santiago Álvarez',
		'Dra. Valentina Ruiz',
		'Dr. Federico Benítez',
		'Dra. Agustina Molina',
		'Dr. Joaquín Herrera'
	];
	const places = [
		'Sede Palermo',
		'Sede Belgrano',
		'Sede Caballito',
		'Sede Recoleta',
		'Sede Rosario',
		'Sede Córdoba',
		'Sede Mendoza',
		'Sede La Plata',
		'Sede Mar del Plata',
		'Sede Salta',
		'Sede San Miguel de Tucumán',
		'Sede Neuquén',
		'Sede Santa Fe',
		'Sede Bahía Blanca'
	];

	let place = $state<(string | number)[]>(['Sede Palermo']);
	let action = $state('nothing yet');
	let dark = $state(false);
	let glass = $state(false);
	let hydrated = $state(false);

	// Preview only: what a push does inside the sheet (`?inside=`).
	const insides = ['cut', 'fade', 'short', 'soft'];
	let inside = $state('fade');
	// Preview only: how long it takes, in ms (`?speed=`).
	const speeds = [360, 300, 250, 200];
	let speed = $state(250);
	// Preview only: how the rows of the submenu come in (`?rows=`).
	const ways = ['slide', 'quick', 'near'];
	let rows = $state('quick');
	let reduced = $state(false);
	const pick = (name: string, ms: number, way = rows) => {
		rows = way;
		inside = name;
		speed = ms;
		history.replaceState(history.state, '', `?inside=${name}&speed=${ms}&rows=${rows}`);
	};
	$effect(() => {
		if (!hydrated) return;
		const root = document.documentElement;
		root.dataset.menuInside = inside;
		root.dataset.menuSpeed = String(speed);
		root.dataset.menuRows = rows;
		root.style.setProperty('--menu-speed', `${speed}ms`);
	});

	onMount(() => {
		const root = document.documentElement;
		dark = root.classList.contains('dark');
		const material = root.getAttribute('data-material');
		glass = material === 'glass';
		const query = new URLSearchParams(location.search);
		const asked = query.get('inside');
		if (asked && insides.includes(asked)) inside = asked;
		const ms = Number(query.get('speed'));
		if (speeds.includes(ms)) speed = ms;
		const way = query.get('rows');
		if (way && ways.includes(way)) rows = way;
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		hydrated = true;
		return () => {
			delete root.dataset.menuInside;
			delete root.dataset.menuSpeed;
			delete root.dataset.menuRows;
			root.style.removeProperty('--menu-speed');
			if (material) root.setAttribute('data-material', material);
			else root.removeAttribute('data-material');
		};
	});

	$effect(() => {
		if (!hydrated) return;
		document.documentElement.classList.toggle('dark', dark);
		if (glass) document.documentElement.setAttribute('data-material', 'glass');
		else document.documentElement.removeAttribute('data-material');
	});
</script>

<svelte:head>
	<title>Submenu push · lab</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main
	id="main"
	class="bg-canvas text-body text-ink mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-4 py-6"
	data-hydrated={hydrated || undefined}
>
	<header class="flex flex-col gap-1">
		<h1 class="font-display text-[1.75rem] leading-tight">Submenu push</h1>
		<p class="text-ink-muted">Open a menu, go into the submenu and back. Try it fast, too.</p>
	</header>

	<section class="flex flex-col items-stretch gap-2">
		<Menu.Root>
			<Menu.Trigger class="w-full">Appointment · short submenu</Menu.Trigger>
			<Menu.Content aria-label="Appointment">
				<Menu.Item icon={Pencil} onAction={() => (action = 'Edit')}>Edit</Menu.Item>
				<Menu.Item icon={Copy} onAction={() => (action = 'Duplicate')}>Duplicate</Menu.Item>
				<Menu.SubmenuRoot>
					<Menu.SubmenuTrigger icon={Share}>Send to</Menu.SubmenuTrigger>
					<Menu.Content>
						<Menu.Item onAction={() => (action = 'Sent to Sede Rosario')}>Sede Rosario</Menu.Item>
						<Menu.Item onAction={() => (action = 'Sent to Sede Córdoba')}>Sede Córdoba</Menu.Item>
					</Menu.Content>
				</Menu.SubmenuRoot>
				<Menu.Separator />
				<Menu.Item icon={Trash} intent="danger" onAction={() => (action = 'Delete')}>
					Delete
				</Menu.Item>
			</Menu.Content>
		</Menu.Root>

		<Menu.Root>
			<Menu.Trigger class="w-full">Patient · long submenu</Menu.Trigger>
			<Menu.Content aria-label="Patient">
				<Menu.Item icon={Pencil} onAction={() => (action = 'Open record')}>Open record</Menu.Item>
				<Menu.SubmenuRoot>
					<Menu.SubmenuTrigger icon={Stethoscope}>Assign to</Menu.SubmenuTrigger>
					<Menu.Content>
						{#each doctors as name (name)}
							<Menu.Item onAction={() => (action = `Assigned to ${name}`)}>{name}</Menu.Item>
						{/each}
					</Menu.Content>
				</Menu.SubmenuRoot>
				<Menu.Item icon={Copy} onAction={() => (action = 'Copy DNI')}>Copy DNI</Menu.Item>
			</Menu.Content>
		</Menu.Root>

		<Menu.Root>
			<Menu.Trigger class="w-full">Reschedule · searchable submenu</Menu.Trigger>
			<Menu.Content aria-label="Reschedule">
				<Menu.Item icon={Pencil} onAction={() => (action = 'Change time')}>Change time</Menu.Item>
				<Menu.SubmenuRoot>
					<Menu.SubmenuTrigger icon={MapPin}>Move to</Menu.SubmenuTrigger>
					<Menu.Content flush aria-label="Move to">
						<Autocomplete.Root>
							<Autocomplete.Input aria-label="Search locations" placeholder="Search locations…" />
							<Autocomplete.List
								aria-label="Locations"
								value={place}
								onChange={(value) => {
									place = Array.from(value);
									action = `Moved to ${place[0]}`;
								}}
							>
								{#each places as name (name)}
									<Autocomplete.Item id={name}>{name}</Autocomplete.Item>
								{/each}
								<Autocomplete.Empty>No locations match</Autocomplete.Empty>
							</Autocomplete.List>
						</Autocomplete.Root>
					</Menu.Content>
				</Menu.SubmenuRoot>
				<Menu.Item icon={Trash} intent="danger" onAction={() => (action = 'Cancel appointment')}>
					Cancel appointment
				</Menu.Item>
			</Menu.Content>
		</Menu.Root>

		<Menu.Root>
			<Menu.Trigger class="w-full">Study results · nested submenu</Menu.Trigger>
			<Menu.Content aria-label="Study results">
				<Menu.Item icon={Pencil} onAction={() => (action = 'Add note')}>Add note</Menu.Item>
				<Menu.SubmenuRoot>
					<Menu.SubmenuTrigger icon={Share}>Share</Menu.SubmenuTrigger>
					<Menu.Content>
						<Menu.Item onAction={() => (action = 'Emailed Camila Duarte')}>
							Email Camila Duarte
						</Menu.Item>
						<Menu.SubmenuRoot>
							<Menu.SubmenuTrigger>Send to a branch</Menu.SubmenuTrigger>
							<Menu.Content>
								<Menu.Item onAction={() => (action = 'Sent to Sede Palermo')}>
									Sede Palermo
								</Menu.Item>
								<Menu.Item onAction={() => (action = 'Sent to Sede Rosario')}>
									Sede Rosario
								</Menu.Item>
								<Menu.Item onAction={() => (action = 'Sent to Sede Córdoba')}>
									Sede Córdoba
								</Menu.Item>
							</Menu.Content>
						</Menu.SubmenuRoot>
						<Menu.Item onAction={() => (action = 'Downloaded')}>Download PDF</Menu.Item>
					</Menu.Content>
				</Menu.SubmenuRoot>
				<Menu.Item icon={Copy} onAction={() => (action = 'Copy link')}>Copy link</Menu.Item>
			</Menu.Content>
		</Menu.Root>
	</section>

	<section class="flex flex-col gap-2">
		<p class="text-ink-muted">Inside of the push</p>
		<div class="grid grid-cols-4 gap-2">
			{#each insides as name (name)}
				<button
					type="button"
					class="border-line text-ink aria-pressed:bg-hover h-9 rounded-md border aria-pressed:font-semibold"
					aria-pressed={inside === name}
					onclick={() => pick(name, speed)}
				>
					{name}
				</button>
			{/each}
		</div>
	</section>

	<section class="flex flex-col gap-2">
		<p class="text-ink-muted">Speed, in milliseconds</p>
		<div class="grid grid-cols-4 gap-2">
			{#each speeds as ms (ms)}
				<button
					type="button"
					class="border-line text-ink aria-pressed:bg-hover h-9 rounded-md border aria-pressed:font-semibold"
					aria-pressed={speed === ms}
					onclick={() => pick(inside, ms)}
				>
					{ms}
				</button>
			{/each}
		</div>
	</section>

	<section class="flex flex-col gap-2">
		<p class="text-ink-muted">How the rows come in (fade only)</p>
		<div class="grid grid-cols-3 gap-2">
			{#each ways as way (way)}
				<button
					type="button"
					class="border-line text-ink aria-pressed:bg-hover h-9 rounded-md border aria-pressed:font-semibold"
					aria-pressed={rows === way}
					onclick={() => pick(inside, speed, way)}
				>
					{way}
				</button>
			{/each}
		</div>
		<p class="text-ink-muted">Reduced motion on this device: {reduced ? 'on' : 'off'}</p>
	</section>

	<section class="flex flex-col gap-2">
		<Switch.Root label="Dark" bind:checked={dark} />
		<Switch.Root label="Glass" bind:checked={glass} />
	</section>

	<p class="text-ink-muted" data-testid="action">Last action: {action}</p>
</main>

<style>
	/* Preview only. `fade` and `short` cut nothing inside the card. */
	:global(
		html:is([data-menu-inside='fade'], [data-menu-inside='short'])
			[data-menu-mover]
			> [data-menu-page]
	),
	:global(
		html:is([data-menu-inside='fade'], [data-menu-inside='short'])
			[data-menu-mover]
			[data-menu-page]
			> :not([data-menu-edge])
	) {
		overflow: visible;
	}

	/*
	 * `soft`: each page's box reaches 40px past its trailing edge and fades out over them. The mask
	 * never changes: it travels with the box.
	 */
	:global(html[data-menu-inside='soft'] [data-menu-mover] > [data-menu-page]) {
		margin-inline-end: -40px;
		padding-inline-end: 40px;
		mask-image: linear-gradient(to right, #000 calc(100% - 40px), transparent);
	}
	:global(html[data-menu-inside='soft'] [data-menu-mover] [role='menu'] > [data-menu-page]) {
		inset-inline-end: -40px;
		padding-inline-end: 40px;
		mask-image: linear-gradient(to right, #000 calc(100% - 40px), transparent);
	}
	:global(html[dir='rtl'][data-menu-inside='soft'] [data-menu-mover] > [data-menu-page]),
	:global(
		html[dir='rtl'][data-menu-inside='soft'] [data-menu-mover] [role='menu'] > [data-menu-page]
	) {
		mask-image: linear-gradient(to left, #000 calc(100% - 40px), transparent);
	}
</style>
