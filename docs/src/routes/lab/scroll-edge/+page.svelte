<!--
	A fixture for the end-to-end tests, the screenshots and the frame timings of Scroll Edge, not
	a page of the docs: a long inbox over the page's own scroll, the edges fixed to the viewport.
	`?effect=off` keeps the controls and drops the effect, to time the one against the other.
	`?size=` sets the reach of both edges. `?in=dialog|drawer|card` stands sticky edges in one of the
	kit's surfaces instead, and `?variant=fade` and `?bare` pick their look. `?corners=squircle`
	and `?theme=dark` set the flags on the page. `?show=always` draws them with no scroll to follow.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Avatar from '@registry/ui/avatar';
	import * as Button from '@registry/ui/button';
	import * as Dialog from '@registry/ui/dialog';
	import * as Drawer from '@registry/ui/drawer';
	import * as ScrollArea from '@registry/ui/scroll-area';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { type ScrollEdgeVariant } from '@registry/ui/scroll-edge';
	import CalendarIcon from '@lucide/svelte/icons/calendar-days';
	import InboxIcon from '@lucide/svelte/icons/inbox';
	import FilterIcon from '@lucide/svelte/icons/list-filter';
	import WriteIcon from '@lucide/svelte/icons/pencil-line';
	import SettingsIcon from '@lucide/svelte/icons/settings-2';
	import PeopleIcon from '@lucide/svelte/icons/users';

	const names = [
		'Martina Giménez',
		'Joaquín Ferreyra',
		'Lucía Benítez',
		'Tomás Acosta',
		'Valentina Sosa',
		'Santiago Molina',
		'Camila Herrera',
		'Mateo Ríos'
	];
	const subjects = [
		'Thursday’s visit in Palermo',
		'Photos of the new room',
		'Lab results came in',
		'Invoice 0042, $ 148.500',
		'Trip to Córdoba',
		'Could we move it to Friday?'
	];
	const colors = ['#e06666', '#f6b26b', '#6aa84f', '#3d85c6', '#8e7cc3'];
	const picture = (i: number) =>
		`data:image/svg+xml,${encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice"><rect width="320" height="120" fill="${colors[i % 5]}"/><circle cx="232" cy="40" r="22" fill="#fff2cc"/><path d="M0 84Q72 38 152 82T320 66V120H0Z" fill="${colors[(i + 2) % 5]}"/><path d="M0 108Q112 70 208 104T320 98V120H0Z" fill="#1f3d35"/></svg>`
		)}`;

	let effect = $state(true);
	let size = $state<string>();
	let inside = $state<string | null>(null);
	let variant = $state<ScrollEdgeVariant>('blur');
	let bare = $state(false);
	let show = $state<'scroll' | 'always'>('scroll');
	onMount(() => {
		const query = new URLSearchParams(location.search);
		effect = query.get('effect') !== 'off';
		size = query.get('size') ?? undefined;
		inside = query.get('in');
		variant = query.get('variant') === 'fade' ? 'fade' : 'blur';
		bare = query.has('bare');
		show = query.get('show') === 'always' ? 'always' : 'scroll';
		const corners = query.get('corners');
		if (corners) document.documentElement.dataset.corners = corners;
		if (query.get('theme') === 'dark') document.documentElement.classList.add('dark');
	});
</script>

<svelte:head>
	<title>Scroll Edge lab</title>
	<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
</svelte:head>

{#snippet top()}
	<Button.Root variant="outline" size="icon-lg" class="rounded-full" aria-label="Filter">
		<FilterIcon />
	</Button.Root>
	<h1 class="text-emphasis touch:text-heading text-ink font-semibold">Inbox</h1>
	<Button.Root variant="outline" size="icon-lg" class="rounded-full" aria-label="New message">
		<WriteIcon />
	</Button.Root>
{/snippet}

{#snippet bottom()}
	<nav aria-label="Sections" class="bg-surface flex gap-1 rounded-full p-1 shadow-lg">
		{#each [['Inbox', InboxIcon], ['Agenda', CalendarIcon], ['People', PeopleIcon], ['Settings', SettingsIcon]] as const as [label, Icon], i (label)}
			<Button.Root
				variant="ghost"
				size="icon-lg"
				class="touch:w-15 w-13 rounded-full {i === 0 ? 'bg-hover text-ink' : ''}"
				aria-label={label}
				aria-current={i === 0 ? 'page' : undefined}
			>
				<Icon />
			</Button.Root>
		{/each}
	</nav>
{/snippet}

{#snippet rows(wash: 'surface' | 'overlay')}
	{#if bare}
		<ScrollEdge.Root {wash} {variant} {size} {show} />
	{:else}
		<ScrollEdge.Root {wash} {variant} {size} {show} class="px-4 pt-3 pb-2">
			<p class="text-emphasis text-ink font-semibold">Turnos</p>
		</ScrollEdge.Root>
	{/if}
	<ul class="text-body text-ink">
		{#each { length: 40 }, i (i)}
			<li class="px-4 py-1.5">
				<p class="font-semibold">{names[i % names.length]}</p>
				<p class="truncate">{subjects[i % subjects.length]}</p>
			</li>
		{/each}
	</ul>
	<ScrollEdge.Root side="bottom" {wash} {variant} {size} {show} />
{/snippet}

{#if inside === 'card'}
	<div class="bg-canvas flex min-h-dvh items-start justify-center p-6">
		<div class="bg-surface w-80 overflow-hidden rounded-[2rem] shadow-md" data-host>
			<ScrollArea.Root label="Turnos" class="h-96">{@render rows('surface')}</ScrollArea.Root>
		</div>
	</div>
{:else if inside === 'dialog'}
	<Dialog.Root defaultOpen>
		<Dialog.Content presentation="dialog" data-host>
			<Dialog.Title class="sr-only">Turnos</Dialog.Title>
			<Dialog.Body class="touch:gap-0 touch:pb-0 h-96 gap-0 px-0 py-0">
				{@render rows('overlay')}
			</Dialog.Body>
		</Dialog.Content>
	</Dialog.Root>
{:else if inside === 'drawer'}
	<Drawer.Root defaultOpen>
		<Drawer.Content showCloseButton={false} data-host>
			<Drawer.Title class="sr-only">Turnos</Drawer.Title>
			<Drawer.Body class="touch:gap-0 touch:pb-0 gap-0 px-0 py-0">
				{@render rows('overlay')}
			</Drawer.Body>
		</Drawer.Content>
	</Drawer.Root>
{:else}
	<div class="bg-canvas min-h-dvh">
		{#if effect}
			<ScrollEdge.Root
				position="fixed"
				{size}
				{show}
				class="mx-auto flex max-w-md items-center justify-between p-3"
			>
				{@render top()}
			</ScrollEdge.Root>
		{:else}
			<div
				class="fixed inset-x-0 top-0 z-10 mx-auto flex max-w-md items-center justify-between p-3"
			>
				{@render top()}
			</div>
		{/if}

		<ul class="mx-auto max-w-md pt-16 pb-24">
			{#each { length: 120 }, i (i)}
				<li class="flex gap-3 px-4 py-3">
					<Avatar.Root name={names[i % names.length]} size="lg" decorative />
					<div class="text-body touch:text-emphasis min-w-0 flex-1">
						<p class="text-ink truncate font-semibold">{names[i % names.length]}</p>
						<p class="text-ink truncate">{subjects[i % subjects.length]}</p>
						<p class="text-ink-muted truncate">Message {i + 1} from the front desk in Rosario.</p>
						{#if i % 4 === 1}
							<img src={picture(i)} alt="" class="mt-2 h-24 w-full rounded-lg object-cover" />
						{/if}
					</div>
				</li>
			{/each}
		</ul>

		{#if effect}
			<ScrollEdge.Root position="fixed" side="bottom" {size} {show} class="flex justify-center p-3">
				{@render bottom()}
			</ScrollEdge.Root>
		{:else}
			<div class="fixed inset-x-0 bottom-0 z-10 flex justify-center p-3">{@render bottom()}</div>
		{/if}
	</div>
{/if}
