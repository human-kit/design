import { m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 10,
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Balance' },
		result: { attribute: '[data-bench] [role="columnheader"][aria-sort], [data-bench] th[aria-sort]', name: 'aria-sort', not: 'none' }
	},
	hk: {
		imports: [ns('Table', 'table')],
		data: ['makeRows'],
		script: `const tableRows = makeRows(10);
let sort = $state.raw<{ column: string; direction: 'ascending' | 'descending' } | undefined>(undefined);
const rows = $derived.by(() => {
	if (!sort) return tableRows;
	const sign = sort.direction === 'ascending' ? 1 : -1;
	return [...tableRows].sort((a, b) => sign * a.balance.localeCompare(b.balance));
});`,
		markup: `<Table.Root aria-label="Patients {tick}" bind:sortDescriptor={sort}>
	<Table.Header>
		<Table.Row>
			<Table.Head id="name" rowHeader>Patient</Table.Head>
			<Table.Head id="status">Status</Table.Head>
			<Table.Head id="doctor">Doctor</Table.Head>
			<Table.Head id="balance" sortable class="text-end">Balance</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each rows as row (row.id)}
			<Table.Row id={row.id}>
				<Table.Cell>{row.name}</Table.Cell>
				<Table.Cell>{row.status}</Table.Cell>
				<Table.Cell>{row.doctor}</Table.Cell>
				<Table.Cell class="text-end">{row.balance}</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>`
	},
	'shadcn-svelte': {
		imports: ["import * as Table from '#lib/components/ui/table/index.js';"],
		data: ['makeRows'],
		script: `const tableRows = makeRows(10);`,
		markup: `<Table.Root aria-label="Patients">
	<Table.Header>
		<Table.Row>
			<Table.Head>Patient</Table.Head>
			<Table.Head>Status</Table.Head>
			<Table.Head>Doctor</Table.Head>
			<Table.Head class="text-right">Balance</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each tableRows as row (row.id)}
			<Table.Row>
				<Table.Cell>{row.name}</Table.Cell>
				<Table.Cell>{row.status}</Table.Cell>
				<Table.Cell>{row.doctor}</Table.Cell>
				<Table.Cell class="text-right">{row.balance}</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>`,
		interaction: { type: 'none', reason: 'A static table: sorting is a recipe over a third-party grid.' }
	},
	'shadcn-react': {
		imports: ["import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';"],
		data: ['makeRows'],
		module: `const tableRows10 = makeRows(10);`,
		markup: `<Table aria-label="Patients">
	<TableHeader>
		<TableRow>
			<TableHead>Patient</TableHead>
			<TableHead>Status</TableHead>
			<TableHead>Doctor</TableHead>
			<TableHead className="text-right">Balance</TableHead>
		</TableRow>
	</TableHeader>
	<TableBody>
		{tableRows10.map((row) => (
			<TableRow key={row.id}>
				<TableCell>{row.name}</TableCell>
				<TableCell>{row.status}</TableCell>
				<TableCell>{row.doctor}</TableCell>
				<TableCell className="text-right">{row.balance}</TableCell>
			</TableRow>
		))}
	</TableBody>
</Table>`,
		interaction: { type: 'none', reason: 'A static table: sorting is a recipe over a third-party grid.' }
	},
	mui: {
		imports: [m('Paper'), m('Table'), m('TableBody'), m('TableCell'), m('TableContainer'), m('TableHead'), m('TableRow'), m('TableSortLabel')],
		data: ['makeRows'],
		module: `const tableRows10 = makeRows(10);`,
		hooks: `const [order, setOrder] = useState<'asc' | 'desc' | null>(null);
const rows = order ? [...tableRows10].sort((a, b) => (order === 'asc' ? 1 : -1) * a.balance.localeCompare(b.balance)) : tableRows10;`,
		markup: `<TableContainer component={Paper}>
	<Table aria-label={\`Patients \${tick}\`}>
		<TableHead>
			<TableRow>
				<TableCell>Patient</TableCell>
				<TableCell>Status</TableCell>
				<TableCell>Doctor</TableCell>
				<TableCell align="right" sortDirection={order ?? false}>
					<TableSortLabel active={order !== null} direction={order ?? 'asc'} onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}>Balance</TableSortLabel>
				</TableCell>
			</TableRow>
		</TableHead>
		<TableBody>
			{rows.map((row) => (
				<TableRow key={row.id}>
					<TableCell component="th" scope="row">{row.name}</TableCell>
					<TableCell>{row.status}</TableCell>
					<TableCell>{row.doctor}</TableCell>
					<TableCell align="right">{row.balance}</TableCell>
				</TableRow>
			))}
		</TableBody>
	</Table>
</TableContainer>`,
		interaction: { type: 'click', target: { role: 'button', name: 'Balance' }, exact: false, result: { attribute: '[data-bench] th[aria-sort]', name: 'aria-sort', not: 'none' } }
	}
};
