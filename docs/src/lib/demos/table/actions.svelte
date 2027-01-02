<script lang="ts">
	import CalendarClock from '@lucide/svelte/icons/calendar-clock';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import Trash from '@lucide/svelte/icons/trash-2';
	import * as Menu from '@registry/ui/menu';
	import * as Table from '@registry/ui/table';
	import { tableStyles, type TableSelectionKey } from '@registry/ui/table';

	const visits = [
		{ id: 'v1', time: '08:30', patient: 'Ana Gómez', kind: 'Follicle scan' },
		{ id: 'v2', time: '10:00', patient: 'Lucía Pérez', kind: 'Embryo transfer' },
		{ id: 'v3', time: '11:45', patient: 'Marta Díaz', kind: 'Consultation' }
	];

	let opened = $state<TableSelectionKey>();
	const openedVisit = $derived(visits.find((visit) => visit.id === opened));
</script>

<div class="flex w-full max-w-lg flex-col gap-2">
	<!-- A press on the row opens it; the menu in its last cell holds the rest. -->
	<Table.Root
		aria-label="Visits today"
		onRowAction={(id) => (opened = id)}
		class="min-w-90"
		stack="narrow"
	>
		<Table.Header>
			<Table.Row>
				<Table.Head id="time" width={72}>Time</Table.Head>
				<Table.Head id="patient" rowHeader>Patient</Table.Head>
				<Table.Head id="kind">Visit</Table.Head>
				<Table.Head id="actions" width={40} textValue="Actions">
					<span class="sr-only">Actions</span>
				</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each visits as visit (visit.id)}
				<Table.Row id={visit.id} textValue={visit.patient}>
					<Table.Cell class="text-ink-muted tabular-nums">{visit.time}</Table.Cell>
					<Table.Cell>{visit.patient}</Table.Cell>
					<Table.Cell class="text-ink-muted">{visit.kind}</Table.Cell>
					<Table.InteractiveCell class={tableStyles.actions()}>
						<Menu.Root>
							<Menu.Trigger variant="ghost" size="icon-sm" aria-label="Actions for {visit.patient}">
								<Ellipsis />
							</Menu.Trigger>
							<Menu.Content>
								<Menu.Item icon={FolderOpen} onAction={() => (opened = visit.id)}>Open</Menu.Item>
								<Menu.Item icon={CalendarClock}>Reschedule</Menu.Item>
								<Menu.Separator />
								<Menu.Item icon={Trash} intent="danger">Cancel visit</Menu.Item>
							</Menu.Content>
						</Menu.Root>
					</Table.InteractiveCell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
	<p class="text-small text-ink-muted" aria-live="polite">
		{openedVisit ? `Opened ${openedVisit.patient}, ${openedVisit.time}` : 'Press a row to open it'}
	</p>
</div>
