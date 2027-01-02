// @human-kit/design: the stress pages and the extras. The component pages are in specs/.

import { ns } from '../../specs/_hk.mjs';

export default {
	framework: 'svelte',
	dataImport: '#lib/bench/data.ts',
	harnessImport: '#lib/bench/harness.svelte.ts',

	stress: {
		'buttons-500': {
			imports: [ns('Button', 'button')],
			data: ['makeLabels'],
			script: `const buttonLabels = makeLabels('Button', 500);`,
			markup: `<div style="display:flex;flex-wrap:wrap;gap:8px">
	{#each buttonLabels as label (label)}
		<Button.Root>{label}</Button.Root>
	{/each}
</div>`
		},
		'inputs-200': {
			imports: [ns('Input', 'input')],
			data: ['makeLabels'],
			script: `const inputLabels = makeLabels('Field', 200);`,
			markup: `<div style="display:grid;grid-template-columns:repeat(4,200px);gap:8px">
	{#each inputLabels as label (label)}
		<Input.Root aria-label={label} placeholder={label} />
	{/each}
</div>`
		},
		'select-1000': selectStress(1000),
		'select-5000': selectStress(5000),
		'combobox-1000': comboboxStress(1000),
		'combobox-5000': comboboxStress(5000),
		'checkbox-200': {
			imports: [ns('Checkbox', 'checkbox')],
			data: ['makeLabels'],
			script: `const checkLabels = makeLabels('Item', 200);
let checked = $state<boolean[]>(checkLabels.map(() => false));
const checkedCount = $derived(checked.filter(Boolean).length);`,
			markup: `<form>
	<p data-bench-probe="count">{checkedCount} selected</p>
	<div style="display:grid;grid-template-columns:repeat(4,200px);gap:8px">
		{#each checkLabels as label, index (label)}
			<Checkbox.Root label={label} bind:checked={checked[index]} />
		{/each}
	</div>
</form>`
		},
		'table-100': {
			imports: [ns('Table', 'table')],
			data: ['makeRows'],
			script: `const tableRows = makeRows(100);`,
			markup: `<Table.Root aria-label="Patients">
	<Table.Header>
		<Table.Row>
			<Table.Head id="name" rowHeader>Patient</Table.Head>
			<Table.Head id="status">Status</Table.Head>
			<Table.Head id="doctor">Doctor</Table.Head>
			<Table.Head id="balance" class="text-end">Balance</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each tableRows as row (row.id)}
			<Table.Row id={row.id}>
				<Table.Cell>{row.name}</Table.Cell>
				<Table.Cell>{row.status}</Table.Cell>
				<Table.Cell>{row.doctor}</Table.Cell>
				<Table.Cell class="text-end">{row.balance}</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>`
		}
	},

	// Outside the comparison: the same 5,000-option lists with the opt-in virtualizer.
	extras: {
		'select-5000-virtual': selectVirtual(5000),
		'combobox-5000-virtual': comboboxVirtual(5000)
	}
};

// The opt-in long-list mode its docs show: `items` with a row snippet, and `virtualizer`.
function selectVirtual(count) {
	return {
		imports: [ns('Select', 'select')],
		data: ['makeOptions'],
		script: `const options = makeOptions(${count});
let chosen = $state<string | number | null>(null);`,
		markup: `<Select.Root bind:value={chosen} name="option" items={options} class="w-64">
	<Select.Label>Option</Select.Label>
	<Select.Trigger />
	<Select.Content items={options} virtualizer={{ rowHeight: 24 }}>
		{#snippet children(option: { id: string; label: string })}
			<Select.Item id={option.id}>{option.label}</Select.Item>
		{/snippet}
	</Select.Content>
</Select.Root>`
	};
}

function comboboxVirtual(count) {
	return {
		imports: [ns('Combobox', 'combobox')],
		data: ['makeOptions'],
		script: `const options = makeOptions(${count});
let chosen = $state<string | number | null | (string | number)[]>(null);`,
		markup: `<Combobox.Root class="w-64" aria-label="Option" placeholder="Search an option" items={options} virtualizer={{ rowHeight: 24 }} bind:value={chosen}>
	{#snippet children(option: { id: string; label: string })}
		<Combobox.Item id={option.id}>{option.label}</Combobox.Item>
	{/snippet}
</Combobox.Root>`
	};
}

function selectStress(count) {
	return {
		imports: [ns('Select', 'select')],
		data: ['makeOptions'],
		script: `const options = makeOptions(${count});
let chosen = $state<string | number | null>(null);`,
		markup: `<Select.Root bind:value={chosen} name="option" items={options} class="w-64">
	<Select.Label>Option</Select.Label>
	<Select.Trigger />
	<Select.Content>
		{#each options as option (option.id)}
			<Select.Item id={option.id}>{option.label}</Select.Item>
		{/each}
	</Select.Content>
</Select.Root>`
	};
}

function comboboxStress(count) {
	return {
		imports: [ns('Combobox', 'combobox')],
		data: ['makeOptions'],
		script: `const options = makeOptions(${count});
let chosen = $state<string | number | null | (string | number)[]>(null);`,
		markup: `<Combobox.Root class="w-64" aria-label="Option" placeholder="Search an option" bind:value={chosen}>
	{#each options as option (option.id)}
		<Combobox.Item id={option.id}>{option.label}</Combobox.Item>
	{/each}
</Combobox.Root>`
	};
}
