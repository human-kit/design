<script lang="ts">
	import * as Table from '@registry/ui/table';

	const notes = [
		{
			id: 'n1',
			date: '2 Dec',
			author: 'Dr. Ruiz',
			text: 'Eleven follicles over 14 mm on the left ovary, nine on the right. Trigger tonight at 22:00.'
		},
		{
			id: 'n2',
			date: '30 Nov',
			author: 'Nurse Ortega',
			text: 'Patient reports mild bloating, no pain. Reminded her of the fluids.'
		},
		{
			id: 'n3',
			date: '28 Nov',
			author: 'Dr. Ruiz',
			text: 'Estradiol at 1,840 pg/mL. Keep the dose and scan again in two days.'
		}
	];
</script>

<!--
	Drag a grip, or focus it and use the arrows. A long note ends in an ellipsis, with the whole
	text in its title. `ssrMinTableWidth` keeps the server's table as wide as the hydrated one.
-->
<Table.Root aria-label="Clinical notes" frameClass="max-w-xl" ssrMinTableWidth={440}>
	<Table.Header>
		<Table.Row>
			<Table.Head id="date" resizable defaultWidth={80} minWidth={64}>Date</Table.Head>
			<Table.Head id="author" rowHeader resizable defaultWidth={120} minWidth={88}
				>Author</Table.Head
			>
			<Table.Head id="text" defaultWidth={240} minWidth={160}>Note</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each notes as note (note.id)}
			<Table.Row id={note.id}>
				<Table.Cell class="text-ink-muted tabular-nums">{note.date}</Table.Cell>
				<Table.Cell class="truncate">{note.author}</Table.Cell>
				<Table.Cell class="text-ink-muted truncate" title={note.text}>{note.text}</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>
