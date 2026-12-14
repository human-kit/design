<script lang="ts">
	import CalendarClock from '@lucide/svelte/icons/calendar-clock';
	import Download from '@lucide/svelte/icons/download';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import Send from '@lucide/svelte/icons/send';
	import X from '@lucide/svelte/icons/x';
	import XCircle from '@lucide/svelte/icons/circle-x';
	import { quintOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fly } from 'svelte/transition';
	import * as Avatar from '@registry/ui/avatar';
	import * as Badge from '@registry/ui/badge';
	import * as Menu from '@registry/ui/menu';
	import * as SearchField from '@registry/ui/search-field';
	import * as Table from '@registry/ui/table';
	import {
		tableStyles,
		type TableSelectionKey,
		type TableSortDescriptor
	} from '@registry/ui/table';
	import type { BadgeTone } from '@registry/ui/badge';

	type Status = 'Stimulation' | 'Transfer' | 'Beta pending' | 'Pregnant' | 'On hold' | 'Cancelled';
	type Patient = {
		id: string;
		name: string;
		status: Status;
		treatment: string;
		cycleDay: number;
		doctor: string;
		/** An instant, written with its offset. */
		next: string;
		amount: number;
	};

	const TONES: Record<Status, BadgeTone> = {
		Stimulation: 'blue',
		Transfer: 'violet',
		'Beta pending': 'amber',
		Pregnant: 'green',
		'On hold': 'gray',
		Cancelled: 'red'
	};

	// The patients, one per line: record, name, status, cycle day, doctor, next visit (an instant
	// with its offset), balance and treatment.
	const DATA = `
HC-01042|Ana María Gómez|Stimulation|8|Dr. Ruiz|2026-12-07T13:30:00Z|8450|IVF with ICSI, own eggs
HC-01057|Lucía Pérez|Transfer|19|Dr. Vega|2026-12-08T14:00:00Z|3200|Frozen embryo transfer, natural cycle
HC-01063|Marta Díaz Ocampo|Beta pending|27|Dr. Ruiz|2026-12-09T12:15:00Z|12900|IVF with donor eggs and PGT-A on five embryos
HC-01071|Sofía Romero|Pregnant|41|Dr. Luna|2026-12-14T15:45:00Z|1850|IUI, stimulated cycle
HC-01078|Valentina Castro|Stimulation|6|Dr. Vega|2026-12-07T15:00:00Z|6300|Egg freezing, two cycles
HC-01082|Camila Rojas|On hold|2|Dr. Luna|2026-12-21T13:00:00Z|0|IVF with ICSI, own eggs
HC-01090|Laura Fernández|Transfer|17|Dr. Ruiz|2026-12-08T16:30:00Z|4100|Fresh embryo transfer after ICSI
HC-01094|Paula Herrera|Cancelled|9|Dr. Vega|2026-12-11T14:30:00Z|2750|IVF with ICSI, poor response to stimulation
HC-01101|Isabella Moreno|Beta pending|25|Dr. Luna|2026-12-10T13:15:00Z|3600|Frozen embryo transfer, medicated cycle
HC-01108|Daniela Suárez|Stimulation|10|Dr. Ruiz|2026-12-07T14:45:00Z|9100|IVF with ICSI and embryo glue
HC-01115|Gabriela Torres|Pregnant|52|Dr. Vega|2026-12-18T12:30:00Z|11200|IVF with donor eggs
HC-01121|Natalia Vargas|Stimulation|4|Dr. Luna|2026-12-09T15:30:00Z|5400|Egg freezing, one cycle`;
	const patients: Patient[] = DATA.trim()
		.split('\n')
		.map((line) => {
			const [id, name, status, cycleDay, doctor, next, amount, treatment] = line.split('|');
			return {
				id,
				name,
				status: status as Status,
				cycleDay: Number(cycleDay),
				doctor,
				next,
				amount: Number(amount),
				treatment
			};
		});

	// The clinic's time zone, written out: an instant printed without it is a guess at the hour.
	const ZONE = 'America/Argentina/Buenos_Aires';
	const dateParts = new Intl.DateTimeFormat('en-US', {
		timeZone: ZONE,
		weekday: 'short',
		day: 'numeric',
		month: 'short',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	});
	function formatVisit(instant: string) {
		const part = Object.fromEntries(
			dateParts.formatToParts(new Date(instant)).map(({ type, value }) => [type, value])
		);
		return `${part.weekday} ${part.day} ${part.month}, ${part.hour}:${part.minute}`;
	}
	const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

	let query = $state('');
	let sort = $state.raw<TableSortDescriptor | undefined>({
		column: 'next',
		direction: 'ascending'
	});
	let selected = $state.raw(new Set<TableSelectionKey>());

	const rows = $derived.by(() => {
		const needle = query.trim().toLowerCase();
		const found = needle
			? patients.filter((patient) =>
					`${patient.name} ${patient.id} ${patient.doctor}`.toLowerCase().includes(needle)
				)
			: patients;
		if (!sort) return found;
		const key = sort.column as keyof Patient;
		const sign = sort.direction === 'ascending' ? 1 : -1;
		return [...found].sort((a, b) => (a[key] < b[key] ? -sign : a[key] > b[key] ? sign : 0));
	});

	/** Rises from under its place, a step small and blurred, and leaves faster than it came. */
	function rise(_node: Element, { duration, y }: { duration: number; y: number }) {
		return {
			duration: prefersReducedMotion.current ? 0 : duration,
			easing: quintOut,
			css: (t: number, u: number) =>
				`opacity: ${t}; transform: translateY(${u * y}px) scale(${1 - u * 0.04}); filter: blur(${u * 4}px)`
		};
	}

	// The count rolls up as rows are added and down as they are taken away.
	let direction = $state(1);
	let previous = 0;
	$effect.pre(() => {
		direction = selected.size >= previous ? 1 : -1;
		previous = selected.size;
	});

	const barAction =
		'inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full px-2 text-small text-canvas/75 transition-ink hover:bg-canvas/12 hover:text-canvas focus-visible:bg-canvas/12 focus-visible:text-canvas focus-visible:outline-hidden [&_svg]:size-3.5';
</script>

<div class="flex w-full max-w-3xl flex-col gap-3">
	<div class="flex items-center justify-between gap-3">
		<SearchField.Root
			class="min-w-0 flex-1 sm:w-56 sm:flex-none"
			aria-label="Search patients"
			placeholder="Name, record or doctor"
			bind:value={query}
		/>
		<span class="text-small text-ink-muted whitespace-nowrap tabular-nums">
			{rows.length}
			{rows.length === 1 ? 'patient' : 'patients'}
		</span>
	</div>

	<div class="relative">
		<!--
			The frame scrolls both ways: the header stays on top and the patient at the start, so on
			a phone each row still says whose it is. `ssrMinTableWidth` is the sum of the widths, so
			the server's table is as wide as the hydrated one.
		-->
		<Table.Root
			aria-label="Patients in treatment"
			selectionMode="multiple"
			bind:sortDescriptor={sort}
			selectedKeys={selected}
			onSelectionChange={(keys) => (selected = keys)}
			ssrMinTableWidth={1048}
			frameClass="max-h-90"
		>
			<Table.Header>
				<Table.Row>
					<Table.Head id="select" width={40} pin="left" class={tableStyles.check()}>
						<Table.Checkbox />
					</Table.Head>
					<Table.Head
						id="name"
						rowHeader
						sortable
						resizable
						pin="left"
						defaultWidth={184}
						minWidth={140}
					>
						Patient
					</Table.Head>
					<Table.Head id="status" sortable width={124}>Status</Table.Head>
					<Table.Head id="cycleDay" sortable width={96} class="text-end">Cycle day</Table.Head>
					<Table.Head id="next" sortable width={148}>Next visit</Table.Head>
					<Table.Head id="treatment" resizable defaultWidth={200} minWidth={120}
						>Treatment</Table.Head
					>
					<Table.Head id="doctor" sortable width={112}>Doctor</Table.Head>
					<Table.Head id="amount" sortable width={104} class="text-end">Balance</Table.Head>
					<Table.Head id="actions" width={40} textValue="Actions">
						<span class="sr-only">Actions</span>
					</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each rows as patient (patient.id)}
					<Table.Row id={patient.id} textValue={patient.name}>
						<Table.Cell class={tableStyles.check()}><Table.Checkbox /></Table.Cell>
						<Table.Cell>
							<span class="flex min-w-0 items-center gap-2">
								<Avatar.Root name={patient.name} size="sm" decorative />
								<span class="truncate">{patient.name}</span>
							</span>
						</Table.Cell>
						<Table.Cell>
							<Badge.Root tone={TONES[patient.status]}>{patient.status}</Badge.Root>
						</Table.Cell>
						<Table.Cell class="text-end tabular-nums">{patient.cycleDay}</Table.Cell>
						<Table.Cell class="tabular-nums">
							<time datetime={patient.next}>{formatVisit(patient.next)}</time>
						</Table.Cell>
						<Table.Cell class="text-ink-muted truncate" title={patient.treatment}>
							{patient.treatment}
						</Table.Cell>
						<Table.Cell class="text-ink-muted">{patient.doctor}</Table.Cell>
						<Table.Cell
							class="text-end tabular-nums {patient.amount === 0 ? 'text-ink-subtle' : ''}"
						>
							{money.format(patient.amount)}
						</Table.Cell>
						<Table.InteractiveCell class={tableStyles.actions()}>
							<Menu.Root>
								<Menu.Trigger
									variant="ghost"
									size="icon-sm"
									aria-label="Actions for {patient.name}"
								>
									<Ellipsis />
								</Menu.Trigger>
								<Menu.Content>
									<Menu.Item icon={FolderOpen}>Open record</Menu.Item>
									<Menu.Item icon={CalendarClock}>Reschedule visit</Menu.Item>
									<Menu.Item icon={Send}>Send reminder</Menu.Item>
									<Menu.Separator />
									<Menu.Item icon={XCircle} intent="danger">Cancel cycle</Menu.Item>
								</Menu.Content>
							</Menu.Root>
						</Table.InteractiveCell>
					</Table.Row>
				{/each}
				<Table.Empty>No patient matches “{query.trim()}”.</Table.Empty>
			</Table.Body>
		</Table.Root>

		{#if selected.size > 0}
			<!-- What is done with the chosen rows floats over the foot of the list while there are any. -->
			<div
				role="toolbar"
				aria-label="Actions on the selection"
				class="bg-ink text-small text-canvas absolute bottom-3 left-1/2 z-10 flex h-8 -translate-x-1/2 items-center gap-0.5 rounded-full ps-3 pe-1 shadow-lg"
				in:rise={{ duration: 280, y: 16 }}
				out:rise={{ duration: 150, y: 8 }}
			>
				<span class="me-1.5 flex items-center gap-[0.3em] whitespace-nowrap">
					<span class="inline-grid overflow-hidden tabular-nums">
						{#key selected.size}
							<span
								class="[grid-area:1/1]"
								in:fly={{
									y: direction * 10,
									duration: prefersReducedMotion.current ? 0 : 200,
									easing: quintOut
								}}
								out:fly={{
									y: direction * -10,
									duration: prefersReducedMotion.current ? 0 : 140,
									easing: quintOut
								}}
							>
								{selected.size}
							</span>
						{/key}
					</span>
					selected
				</span>
				<button type="button" class={barAction}><Send />Remind</button>
				<button type="button" class={barAction}><Download />Export</button>
				<button
					type="button"
					class="{barAction} w-6 justify-center px-0"
					aria-label="Clear the selection"
					onclick={() => (selected = new Set())}
				>
					<X />
				</button>
			</div>
		{/if}
	</div>
</div>
