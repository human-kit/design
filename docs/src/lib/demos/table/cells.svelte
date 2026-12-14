<script lang="ts">
	import * as Avatar from '@registry/ui/avatar';
	import * as Badge from '@registry/ui/badge';
	import * as Table from '@registry/ui/table';

	const transfers = [
		{
			id: 't1',
			patient: 'Ana María Gómez',
			doctor: 'Dr. Ruiz',
			at: '2026-12-07T13:30:00Z',
			result: 'Positive',
			tone: 'green'
		},
		{
			id: 't2',
			patient: 'Lucía Pérez',
			doctor: 'Dr. Vega',
			at: '2026-12-08T14:00:00Z',
			result: 'Pending',
			tone: 'amber'
		},
		{
			id: 't3',
			patient: 'Marta Díaz Ocampo',
			doctor: 'Dr. Luna',
			at: '2026-12-09T12:15:00Z',
			result: 'Negative',
			tone: 'gray'
		}
	] as const;

	// The clinic's zone, written out in the format and in the header: Buenos Aires is UTC−3 all year.
	const format = new Intl.DateTimeFormat('en-US', {
		timeZone: 'America/Argentina/Buenos_Aires',
		day: 'numeric',
		month: 'short',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	});
	function when(instant: string) {
		const part = Object.fromEntries(
			format.formatToParts(new Date(instant)).map(({ type, value }) => [type, value])
		);
		return `${part.day} ${part.month}, ${part.hour}:${part.minute}`;
	}
</script>

<!-- A least width for the table: on a phone it scrolls rather than squeezing the patient out. -->
<Table.Root aria-label="Embryo transfers" frameClass="max-w-xl" class="min-w-130">
	<Table.Header>
		<Table.Row>
			<Table.Head id="patient" rowHeader>Patient</Table.Head>
			<Table.Head id="result" width={104}>Beta test</Table.Head>
			<Table.Head id="doctor" width={120}>Doctor</Table.Head>
			<Table.Head id="at" width={168} class="text-end">Transfer (Buenos Aires)</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each transfers as transfer (transfer.id)}
			<Table.Row id={transfer.id}>
				<Table.Cell>
					<span class="flex min-w-0 items-center gap-2">
						<Avatar.Root name={transfer.patient} size="sm" decorative />
						<span class="truncate" title={transfer.patient}>{transfer.patient}</span>
					</span>
				</Table.Cell>
				<Table.Cell><Badge.Root tone={transfer.tone}>{transfer.result}</Badge.Root></Table.Cell>
				<Table.Cell>
					<span class="text-ink-muted flex items-center gap-2">
						<Avatar.Root name={transfer.doctor} size="sm" decorative />
						{transfer.doctor}
					</span>
				</Table.Cell>
				<Table.Cell class="text-end tabular-nums">
					<time datetime={transfer.at}>{when(transfer.at)}</time>
				</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>
