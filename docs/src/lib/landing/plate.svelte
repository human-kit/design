<script lang="ts">
	import CalendarDays from '@lucide/svelte/icons/calendar-days';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Inbox from '@lucide/svelte/icons/inbox';
	import Plus from '@lucide/svelte/icons/plus';
	import Users from '@lucide/svelte/icons/users';
	import type { Component } from 'svelte';
	import { LocaleProvider } from '@human-kit/ui/locale-provider';
	import * as Avatar from '@registry/ui/avatar';
	import * as Badge from '@registry/ui/badge';
	import * as Breadcrumbs from '@registry/ui/breadcrumbs';
	import * as Button from '@registry/ui/button';
	import * as DatePicker from '@registry/ui/date-picker';
	import * as EmptyState from '@registry/ui/empty-state';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import * as Pagination from '@registry/ui/pagination';
	import * as SearchField from '@registry/ui/search-field';
	import * as Select from '@registry/ui/select';
	import * as Switch from '@registry/ui/switch';
	import * as Table from '@registry/ui/table';
	import type { TableSortDescriptor } from '@registry/ui/table';
	import * as Tabs from '@registry/ui/tabs';
	import { density } from '@registry/lib/density';
	import { DOCTORS, STATUSES, TONES, formatDay, patients, type Status } from './clinic';

	/**
	 * One screen of an app, built with the kit and nothing else: the list of a clinic's patients,
	 * its navigation at one side and the chosen patient's visit at the other. Three panes on one
	 * grid: each has a head and a foot `--room-bar` tall (44, 52 on touch), so their rules run across
	 * the whole frame. Its gaps and side room are the docs' room tokens, which grow with the parts on
	 * touch.
	 * Everything in it works. A narrow window keeps the list alone.
	 */
	type Icon = Component<Record<string, unknown>>;
	type Section = { id: string; label: string; icon: Icon; title?: string; text?: string };

	const MAIN: Section[] = [
		{
			id: 'inbox',
			label: 'Inbox',
			icon: Inbox,
			title: 'No new messages',
			text: 'What a patient writes to the clinic arrives here.'
		},
		{
			id: 'calendar',
			label: 'Calendar',
			icon: CalendarDays,
			title: 'No visits today',
			text: 'The next one is on Monday 7 December.'
		},
		{ id: 'patients', label: 'Patients', icon: Users }
	];
	const LAB: Section[] = [
		{
			id: 'cultures',
			label: 'Cultures',
			icon: FlaskConical,
			title: 'No cultures in the incubator',
			text: 'A culture shows here from the day of the retrieval.'
		}
	];
	const SECTIONS = [...MAIN, ...LAB];

	const TEAM = ['Elena Ruiz', 'Julián Vega', 'Marta Luna', 'Pedro Gómez', 'Sara Díaz'];
	const PER_PAGE = 7;

	const FILTERS: { id: string; label: string; has: (status: Status) => boolean }[] = [
		{ id: 'all', label: 'All', has: () => true },
		{ id: 'cycle', label: 'In cycle', has: (s) => s !== 'Pregnant' && s !== 'On hold' },
		{ id: 'pregnant', label: 'Pregnant', has: (s) => s === 'Pregnant' },
		{ id: 'hold', label: 'On hold', has: (s) => s === 'On hold' }
	];
	const ANY_DOCTOR = 'any';
	const doctorOptions = [{ id: ANY_DOCTOR, label: 'All doctors' }, ...DOCTORS];
	const doctorName = (id: string) => DOCTORS.find((doctor) => doctor.id === id)?.label ?? '';

	// A link of the rail: a row with an icon and a name, the page shown in the neutral selection.
	const LINK = [
		'flex h-[var(--nav-height,1.625rem)] w-full min-w-0 cursor-pointer items-center text-start text-ink outline-hidden',
		density.text.row,
		density.rowGap,
		density.radius,
		density.px.default,
		'transition-ink motion-reduce:transition-none hover:bg-hover focus-visible:shadow-focus',
		'aria-[current=page]:bg-hover aria-[current=page]:font-medium',
		density.icons.default,
		'[&_svg]:shrink-0 [&_svg]:text-ink-muted aria-[current=page]:[&_svg]:text-ink'
	];

	let section = $state('patients');
	const shown = $derived(SECTIONS.find((item) => item.id === section) ?? MAIN[2]);

	const list = $state(patients());
	let filter = $state('all');
	let doctor = $state<string>(ANY_DOCTOR);
	let query = $state('');
	let page = $state(1);
	let sort = $state.raw<TableSortDescriptor | undefined>({
		column: 'next',
		direction: 'ascending'
	});
	let selectedId = $state(list[0].id);

	const current = $derived(list.find((patient) => patient.id === selectedId) ?? list[0]);

	const rows = $derived.by(() => {
		const has = FILTERS.find((item) => item.id === filter)?.has ?? (() => true);
		const needle = query.trim().toLowerCase();
		const found = list.filter(
			(patient) =>
				has(patient.status) &&
				(doctor === ANY_DOCTOR || patient.doctor === doctor) &&
				(needle === '' || patient.name.toLowerCase().includes(needle))
		);
		if (!sort) return found;
		const key = sort.column === 'name' ? 'name' : 'next';
		const sign = sort.direction === 'ascending' ? 1 : -1;
		// Sorted on the server and in the browser alike: a plain comparison, no locale.
		return found.toSorted((a, b) => {
			const [x, y] = [a[key] ?? '', b[key] ?? ''];
			return x < y ? -sign : x > y ? sign : 0;
		});
	});
	const pageCount = $derived(Math.max(1, Math.ceil(rows.length / PER_PAGE)));
	// A filter can leave fewer pages than the one shown.
	const at = $derived(Math.min(page, pageCount));
	const visible = $derived(rows.slice((at - 1) * PER_PAGE, at * PER_PAGE));

	let serial = 0;
	function addPatient() {
		serial += 1;
		const id = `HC-0${2000 + serial}`;
		list.unshift({
			id,
			name: 'New patient',
			status: 'Stimulation',
			doctor: DOCTORS[0].id,
			next: null,
			day: 1,
			remind: true
		});
		filter = 'all';
		doctor = ANY_DOCTOR;
		query = '';
		selectedId = id;
		// Whatever the order of the list, the new row is on the page shown.
		page = Math.floor(rows.findIndex((patient) => patient.id === id) / PER_PAGE) + 1;
	}

	/** A link of the rail shows its screen in place: the page does not move. */
	function open(id: string) {
		return (event: MouseEvent) => {
			event.preventDefault();
			section = id;
		};
	}
</script>

{#snippet rail(items: Section[], heading?: string)}
	{@const labelled = heading ? 'plate-rail-heading' : undefined}
	<div>
		{#if heading}
			<span
				id={labelled}
				class={[
					'text-ink-subtle flex h-6.5 items-center font-medium',
					density.px.default,
					density.text.meta
				]}>{heading}</span
			>
		{/if}
		<ul class="flex flex-col gap-px" aria-labelledby={labelled}>
			{#each items as item (item.id)}
				{@const Mark = item.icon}
				<li class="flex">
					<a
						href="#plate"
						aria-current={item.id === section ? 'page' : undefined}
						class={LINK}
						onclick={open(item.id)}
					>
						<Mark aria-hidden="true" />
						<span class="min-w-0 flex-1 truncate">{item.label}</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
{/snippet}

<div
	class="bg-surface text-body grid overflow-hidden rounded-xl leading-normal shadow-sm lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_17rem]"
>
	<!-- The rail: where the app goes. -->
	<div class="border-line bg-surface-muted hidden flex-col border-e lg:flex">
		<div
			class="border-line flex h-(--room-bar) shrink-0 items-center gap-2 border-b px-(--room-inset)"
		>
			<span
				class="bg-primary text-on-primary text-caption grid size-5 place-items-center rounded-md font-semibold"
				aria-hidden="true">A</span
			>
			<span class="text-ink truncate font-medium">Andes Clinic</span>
		</div>
		<nav aria-label="Andes Clinic" class="text-body flex flex-1 flex-col gap-4 p-2">
			{@render rail(MAIN)}
			{@render rail(LAB, 'Laboratory')}
		</nav>
		<div
			class="border-line flex h-(--room-bar) shrink-0 items-center gap-2 border-t px-(--room-inset)"
		>
			<Avatar.Root name="Elena Ruiz" size="sm" decorative />
			<span class="text-ink truncate">Dr. Elena Ruiz</span>
		</div>
	</div>

	<!-- The list: what the screen is for. -->
	<div class="flex min-w-0 flex-col">
		<div
			class="border-line flex h-(--room-bar) shrink-0 items-center justify-between gap-3 border-b px-(--room-inset)"
		>
			<Breadcrumbs.Root>
				<Breadcrumbs.List class="flex-nowrap">
					<Breadcrumbs.Item>
						<Breadcrumbs.Link href="#plate" onclick={open('patients')}
							>Andes Clinic</Breadcrumbs.Link
						>
						<Breadcrumbs.Separator />
					</Breadcrumbs.Item>
					<Breadcrumbs.Item>
						<Breadcrumbs.Link current>{shown.label}</Breadcrumbs.Link>
					</Breadcrumbs.Item>
				</Breadcrumbs.List>
			</Breadcrumbs.Root>
			<Avatar.Group max={3} size="sm" aria-label="On duty today">
				{#each TEAM as name (name)}
					<Avatar.Root {name} size="sm" />
				{/each}
			</Avatar.Group>
		</div>

		{#if shown.id === 'patients'}
			<!-- The action of a dense screen's head and its toolbar are small: 24, and 32 on a phone. The
			     default size is a form's, 40 on a phone, and reads oversized in a card this tight. -->
			<div class="flex items-center justify-between gap-3 px-(--room-inset) pt-(--room-inset) pb-1">
				<h3 class="text-title text-ink font-semibold tracking-[-0.015em]">Patients</h3>
				<Button.Root icon={Plus} size="sm" onclick={addPatient}>New patient</Button.Root>
			</div>

			<Tabs.Root
				bind:value={
					() => filter,
					(next) => {
						filter = String(next ?? 'all');
						page = 1;
					}
				}
				class="min-h-0 flex-1"
			>
				<!-- The rule runs from edge to edge, and the first word starts on the pane's edge. -->
				<Tabs.List aria-label="Patients by state" class="px-[calc(var(--room-inset)-0.25rem)]">
					{#each FILTERS as item (item.id)}
						<Tabs.Tab
							value={item.id}
							count={list.filter((patient) => item.has(patient.status)).length}
							class="max-sm:[&>span]:hidden"
						>
							{item.label}
						</Tabs.Tab>
					{/each}
				</Tabs.List>
				<Tabs.Panel value={filter} tabindex={-1} class="flex min-h-0 flex-1 flex-col pt-0">
					<div class="flex h-(--room-bar) items-center gap-(--room-gap) px-(--room-inset)">
						<SearchField.Root
							size="sm"
							class="min-w-0 flex-1 sm:w-56 sm:flex-none"
							aria-label="Search patients"
							placeholder="Search by name"
							bind:value={
								() => query,
								(next) => {
									query = next ?? '';
									page = 1;
								}
							}
						/>
						<Select.Root
							aria-label="Doctor"
							items={doctorOptions}
							bind:value={
								() => doctor,
								(next) => {
									doctor = typeof next === 'string' ? next : ANY_DOCTOR;
									page = 1;
								}
							}
						>
							<Select.Trigger size="sm" class="w-32" />
							<Select.Content>
								{#each doctorOptions as option (option.id)}
									<Select.Item id={option.id}>{option.label}</Select.Item>
								{/each}
							</Select.Content>
						</Select.Root>
					</div>

					<!-- Seven rows, always: a filter never moves the foot of the pane. A phone's column holds
					     the patient and the state only: the next visit and the doctor go, rather than a column
					     cut in half at the edge. Their cells and their <col> both: the primitive sets the cells'
					     display and the columns' widths inline, thus the `!`. The head is 32 and a row 32,
					     or a list row's height on touch, where a row that a press chooses grows to it. -->
					<Table.Root
						variant="ghost"
						aria-label="Patients"
						selectionMode="single"
						disallowEmptySelection
						selectedKeys={[selectedId]}
						onSelectionChange={(keys) => {
							const [first] = keys;
							if (first !== undefined) selectedId = String(first);
						}}
						bind:sortDescriptor={sort}
						frameClass="h-64 touch:h-[calc(2rem+var(--row-height)*7)]"
						class="min-w-[34rem] max-sm:min-w-0 max-sm:[&_col:nth-child(n+3)]:hidden!"
					>
						<Table.Header>
							<Table.Row>
								<Table.Head id="name" rowHeader sortable class="ps-(--room-inset)"
									>Patient</Table.Head
								>
								<Table.Head id="status" width={132} class="max-sm:pe-(--room-inset)"
									>State</Table.Head
								>
								<Table.Head id="next" sortable width={116} class="max-sm:hidden!"
									>Next visit</Table.Head
								>
								<Table.Head id="doctor" width={104} class="pe-(--room-inset) max-sm:hidden!"
									>Doctor</Table.Head
								>
							</Table.Row>
						</Table.Header>
						<Table.Body>
							{#each visible as patient (patient.id)}
								<Table.Row id={patient.id} textValue={patient.name}>
									<Table.Cell class="ps-(--room-inset)">
										<span class="flex min-w-0 items-center gap-2">
											<Avatar.Root name={patient.name} size="sm" decorative />
											<span class="truncate">{patient.name}</span>
										</span>
									</Table.Cell>
									<Table.Cell class="max-sm:pe-(--room-inset)">
										<Badge.Root tone={TONES[patient.status]}>{patient.status}</Badge.Root>
									</Table.Cell>
									<Table.Cell class="tabular-nums max-sm:hidden!">
										{#if patient.next}
											<time datetime={patient.next}>{formatDay(patient.next)}</time>
										{:else}
											<span class="text-ink-subtle">Not set</span>
										{/if}
									</Table.Cell>
									<Table.Cell class="text-ink-muted pe-(--room-inset) max-sm:hidden!"
										>{doctorName(patient.doctor)}</Table.Cell
									>
								</Table.Row>
							{/each}
							<Table.Empty>No patient matches.</Table.Empty>
						</Table.Body>
					</Table.Root>
				</Tabs.Panel>
			</Tabs.Root>

			<!-- The count stays on one line. On a phone's touch column the pages do not fit beside it:
			     the arrows stay and the numbers go, as the count already says where the list is. -->
			<div
				class="border-line flex h-(--room-bar) shrink-0 items-center justify-between gap-3 border-t px-(--room-inset)"
			>
				<p class="text-small text-ink-muted whitespace-nowrap tabular-nums">
					{#if rows.length > 0}
						{(at - 1) * PER_PAGE + 1}–{Math.min(at * PER_PAGE, rows.length)} of {rows.length}
					{:else}
						0 of {list.length}
					{/if}
				</p>
				<Pagination.Root
					bind:page={() => at, (next) => (page = next)}
					count={pageCount}
					label="Pages of patients"
					class="touch:max-sm:[&_ul]:hidden"
				/>
			</div>
		{:else}
			<!-- Any other screen of the rail: empty, and it says so the kit's way. As tall as what it
			     replaces (the title 48, the list 337 and the foot 44), so the frame keeps its height. -->
			<EmptyState.Root title={shown.title} class="min-h-[429px] flex-1 py-16">
				{shown.text}
				{#snippet icon()}{@const Mark = shown.icon}<Mark />{/snippet}
				{#snippet actions()}
					<Button.Root variant="outline" onclick={() => (section = 'patients')}>
						Back to patients
					</Button.Root>
				{/snippet}
			</EmptyState.Root>
		{/if}
	</div>

	<!-- The visit of the chosen patient. Each field writes to the list as it changes. -->
	<div class="border-line hidden flex-col border-s xl:flex">
		<div class="border-line flex h-(--room-bar) shrink-0 items-center border-b px-(--room-inset)">
			<span class="text-ink font-medium">Visit</span>
		</div>
		<div class="flex flex-1 flex-col gap-3.5 p-(--room-inset)">
			<div class="flex items-center gap-2.5 pb-0.5">
				<Avatar.Root name={current.name} size="lg" decorative />
				<div class="min-w-0">
					<p class="text-ink truncate font-medium">{current.name}</p>
					<p class="text-small text-ink-muted tabular-nums">{current.id}</p>
				</div>
			</div>
			<Field.Root label="Name">
				{#snippet children(control)}
					<Input.Root {...control} bind:value={current.name} autocomplete="off" />
				{/snippet}
			</Field.Root>
			<Field.Root label="State">
				{#snippet children(control)}
					<Select.Root
						{...control}
						items={STATUSES}
						bind:value={
							() => current.status,
							(next) => {
								if (typeof next === 'string' && next in TONES) current.status = next as Status;
							}
						}
					>
						<Select.Trigger />
						<Select.Content>
							{#each STATUSES as status (status.id)}
								<Select.Item id={status.id}>{status.label}</Select.Item>
							{/each}
						</Select.Content>
					</Select.Root>
				{/snippet}
			</Field.Root>
			<Field.Root label="Doctor">
				{#snippet children(control)}
					<Select.Root
						{...control}
						items={DOCTORS}
						bind:value={
							() => current.doctor,
							(next) => {
								if (typeof next === 'string') current.doctor = next;
							}
						}
					>
						<Select.Trigger />
						<Select.Content>
							{#each DOCTORS as option (option.id)}
								<Select.Item id={option.id}>{option.label}</Select.Item>
							{/each}
						</Select.Content>
					</Select.Root>
				{/snippet}
			</Field.Root>
			<Field.Root label="Next visit">
				{#snippet children(control)}
					<!-- One locale, given: the server and the browser write the date in the same order. -->
					<LocaleProvider locale="en-GB">
						<DatePicker.Root
							{...control}
							bind:value={() => current.next, (next) => (current.next = next ?? null)}
						/>
					</LocaleProvider>
				{/snippet}
			</Field.Root>
			<Switch.Root
				label="Remind the patient by email"
				bind:checked={current.remind}
				class="pt-0.5"
			/>
		</div>
		<div class="border-line flex h-(--room-bar) shrink-0 items-center border-t px-(--room-inset)">
			<p class="text-small text-ink-muted">Each change is saved as you make it.</p>
		</div>
	</div>
</div>
