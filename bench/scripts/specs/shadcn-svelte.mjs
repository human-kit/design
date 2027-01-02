// shadcn-svelte fixtures, written after the examples in its docs.

const ui = (name) => `#lib/components/ui/${name}/index.js`;
const ns = (alias, name) => `import * as ${alias} from '${ui(name)}';`;
const named = (names, name) => `import { ${names} } from '${ui(name)}';`;

export default {
	framework: 'svelte',
	dataImport: '#lib/bench/data.js',
	harnessImport: '#lib/bench/harness.svelte.js',

	stress: {
		'buttons-500': {
			imports: [named('Button', 'button')],
			data: ['makeLabels'],
			script: `const buttonLabels = makeLabels('Button', 500);`,
			markup: `<div style="display:flex;flex-wrap:wrap;gap:8px">
	{#each buttonLabels as label (label)}
		<Button>{label}</Button>
	{/each}
</div>`
		},
		'inputs-200': {
			imports: [named('Input', 'input')],
			data: ['makeLabels'],
			script: `const inputLabels = makeLabels('Field', 200);`,
			markup: `<div style="display:grid;grid-template-columns:repeat(4,200px);gap:8px">
	{#each inputLabels as label (label)}
		<Input aria-label={label} placeholder={label} />
	{/each}
</div>`
		},
		'select-1000': selectStress(1000),
		'select-5000': selectStress(5000),
		'combobox-1000': comboboxStress(1000),
		'combobox-5000': comboboxStress(5000),
		'checkbox-200': {
			imports: [named('Checkbox', 'checkbox'), named('Label', 'label')],
			data: ['makeLabels'],
			script: `const checkLabels = makeLabels('Item', 200);
let checked = $state<boolean[]>(checkLabels.map(() => false));
const checkedCount = $derived(checked.filter(Boolean).length);`,
			markup: `<form>
	<p data-bench-probe="count">{checkedCount} selected</p>
	<div style="display:grid;grid-template-columns:repeat(4,200px);gap:8px">
		{#each checkLabels as label, index (label)}
			<div class="flex items-center gap-3">
				<Checkbox id="bench-item-{index}" bind:checked={checked[index]} />
				<Label for="bench-item-{index}">{label}</Label>
			</div>
		{/each}
	</div>
</form>`
		},
		'table-100': table(100)
	}
};

function table(count) {
	return {
		imports: [ns('Table', 'table')],
		data: ['makeRows'],
		script: `const tableRows = makeRows(${count});`,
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
</Table.Root>`
	};
}

function selectStress(count) {
	return {
		imports: [ns('Select', 'select'), named('Label', 'label')],
		data: ['makeOptions'],
		script: `const options = makeOptions(${count});
let chosen = $state('');
const chosenLabel = $derived(options.find((option) => option.id === chosen)?.label ?? 'Choose an option');`,
		markup: `<div style="display:flex;flex-direction:column;gap:4px">
	<Label id="bench-option">Option</Label>
	<Select.Root type="single" name="option" bind:value={chosen}>
		<Select.Trigger class="w-64" aria-labelledby="bench-option">{chosenLabel}</Select.Trigger>
		<Select.Content>
			{#each options as option (option.id)}
				<Select.Item value={option.id} label={option.label}>{option.label}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>
</div>`
	};
}

function comboboxStress(count) {
	const spec = combobox('options', 'Search an option', 'chosen');
	return {
		...spec,
		data: ['makeOptions'],
		script: `const options = makeOptions(${count});\n${spec.script}`
	};
}

// The combobox of the docs: a Popover whose trigger is a button, holding a Command.
function combobox(list, placeholder, state) {
	return {
		imports: [
			`import CheckIcon from '@lucide/svelte/icons/check';`,
			`import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down';`,
			`import { tick } from 'svelte';`,
			ns('Command', 'command'),
			ns('Popover', 'popover'),
			named('Button', 'button'),
			`import { cn } from '#lib/utils.js';`
		],
		data: list === 'FRUITS' ? ['FRUITS'] : [],
		script: `let ${state}Open = $state(false);
let ${state} = $state('');
let ${state}Trigger = $state<HTMLButtonElement>(null!);
const ${state}Label = $derived(${list}.find((option) => option.id === ${state})?.label);
function ${state}Close() {
	${state}Open = false;
	tick().then(() => ${state}Trigger.focus());
}`,
		markup: `<Popover.Root bind:open={${state}Open}>
	<Popover.Trigger bind:ref={${state}Trigger}>
		{#snippet child({ props })}
			<Button {...props} variant="outline" class="w-64 justify-between" role="combobox" aria-expanded={${state}Open}>
				{${state}Label || '${placeholder}'}
				<ChevronsUpDownIcon class="opacity-50" />
			</Button>
		{/snippet}
	</Popover.Trigger>
	<Popover.Content class="w-64 p-0">
		<Command.Root>
			<Command.Input placeholder="${placeholder}" />
			<Command.List>
				<Command.Empty>No results.</Command.Empty>
				<Command.Group>
					{#each ${list} as option (option.id)}
						<Command.Item value={option.label} onSelect={() => { ${state} = option.id; ${state}Close(); }}>
							<CheckIcon class={cn(${state} !== option.id && 'text-transparent')} />
							{option.label}
						</Command.Item>
					{/each}
				</Command.Group>
			</Command.List>
		</Command.Root>
	</Popover.Content>
</Popover.Root>`
	};
}
