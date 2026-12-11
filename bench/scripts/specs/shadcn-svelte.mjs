// shadcn-svelte fixtures, written after the examples in its docs.

const ui = (name) => `#lib/components/ui/${name}/index.js`;
const ns = (alias, name) => `import * as ${alias} from '${ui(name)}';`;
const named = (names, name) => `import { ${names} } from '${ui(name)}';`;

export default {
	framework: 'svelte',
	dataImport: '#lib/bench/data.js',
	harnessImport: '#lib/bench/harness.svelte.js',

	components: {
		button: {
			imports: [named('Button', 'button')],
			markup: `<div style="display:flex;gap:12px">
	<Button>Save</Button>
	<Button variant="outline">Cancel</Button>
	<Button variant="ghost">Delete</Button>
</div>`
		},
		input: {
			imports: [named('Input', 'input'), named('Label', 'label')],
			markup: `<div style="display:flex;flex-direction:column;gap:4px;width:256px">
	<Label for="bench-email">Email</Label>
	<Input id="bench-email" type="email" placeholder="name@example.com" />
</div>`
		},
		textarea: {
			imports: [named('Textarea', 'textarea'), named('Label', 'label')],
			markup: `<div style="display:flex;flex-direction:column;gap:4px;width:320px">
	<Label for="bench-notes">Notes</Label>
	<Textarea id="bench-notes" placeholder="Write a note" />
</div>`
		},
		checkbox: {
			imports: [named('Checkbox', 'checkbox'), named('Label', 'label')],
			markup: `<div style="display:flex;flex-direction:column;gap:12px">
	<div class="flex items-center gap-3">
		<Checkbox id="bench-copy" checked />
		<Label for="bench-copy">Send a copy</Label>
	</div>
	<div class="flex items-center gap-3">
		<Checkbox id="bench-charge" />
		<Label for="bench-charge">Charge the visit</Label>
	</div>
</div>`
		},
		'radio-group': {
			imports: [ns('RadioGroup', 'radio-group'), named('Label', 'label')],
			script: `let payer = $state('insurer');`,
			markup: `<div style="display:flex;flex-direction:column;gap:8px">
	<Label id="bench-payer">Who pays</Label>
	<RadioGroup.Root bind:value={payer} aria-labelledby="bench-payer">
		<div class="flex items-center gap-3">
			<RadioGroup.Item value="patient" id="bench-patient" />
			<Label for="bench-patient">Patient</Label>
		</div>
		<div class="flex items-center gap-3">
			<RadioGroup.Item value="insurer" id="bench-insurer" />
			<Label for="bench-insurer">Insurer</Label>
		</div>
		<div class="flex items-center gap-3">
			<RadioGroup.Item value="clinic" id="bench-clinic" />
			<Label for="bench-clinic">Clinic</Label>
		</div>
	</RadioGroup.Root>
</div>`
		},
		switch: {
			imports: [named('Switch', 'switch'), named('Label', 'label')],
			markup: `<div style="display:flex;flex-direction:column;gap:12px">
	<div class="flex items-center gap-3">
		<Switch id="bench-reminders" checked />
		<Label for="bench-reminders">Email reminders</Label>
	</div>
	<div class="flex items-center gap-3">
		<Switch id="bench-prices" />
		<Label for="bench-prices">Show prices</Label>
	</div>
</div>`
		},
		slider: {
			imports: [named('Slider', 'slider'), named('Label', 'label')],
			script: `let weight = $state(72);`,
			markup: `<div style="display:flex;flex-direction:column;gap:8px;width:288px">
	<Label id="bench-weight">Weight</Label>
	<Slider type="single" bind:value={weight} min={30} max={150} aria-labelledby="bench-weight" />
</div>`
		},
		select: {
			imports: [ns('Select', 'select'), named('Label', 'label')],
			data: ['FRUITS'],
			script: `let fruit = $state('apple');
const fruitLabel = $derived(FRUITS.find((option) => option.id === fruit)?.label ?? 'Choose a fruit');`,
			markup: `<div style="display:flex;flex-direction:column;gap:4px">
	<Label id="bench-fruit">Fruit</Label>
	<Select.Root type="single" name="fruit" bind:value={fruit}>
		<Select.Trigger class="w-64" aria-labelledby="bench-fruit">{fruitLabel}</Select.Trigger>
		<Select.Content>
			{#each FRUITS as option (option.id)}
				<Select.Item value={option.id} label={option.label}>{option.label}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>
</div>`
		},
		combobox: combobox('FRUITS', 'Search a fruit', 'pick'),
		menu: {
			imports: [ns('DropdownMenu', 'dropdown-menu'), named('buttonVariants', 'button')],
			markup: `<DropdownMenu.Root>
	<DropdownMenu.Trigger class={buttonVariants({ variant: 'outline' })}>Actions</DropdownMenu.Trigger>
	<DropdownMenu.Content>
		<DropdownMenu.Item>Edit</DropdownMenu.Item>
		<DropdownMenu.Item>Duplicate</DropdownMenu.Item>
		<DropdownMenu.Item>Print</DropdownMenu.Item>
		<DropdownMenu.Separator />
		<DropdownMenu.Item variant="destructive">Delete</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>`
		},
		dialog: {
			imports: [ns('Dialog', 'dialog'), named('Button, buttonVariants', 'button')],
			markup: `<Dialog.Root>
	<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Delete project</Dialog.Trigger>
	<Dialog.Content class="sm:max-w-sm">
		<Dialog.Header>
			<Dialog.Title>Delete the project?</Dialog.Title>
			<Dialog.Description>This removes the project and all of its data.</Dialog.Description>
		</Dialog.Header>
		<Dialog.Footer>
			<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
			<Button variant="destructive">Delete</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>`
		},
		popover: {
			imports: [ns('Popover', 'popover'), named('buttonVariants', 'button')],
			markup: `<Popover.Root>
	<Popover.Trigger class={buttonVariants({ variant: 'outline' })}>Adjust dose</Popover.Trigger>
	<Popover.Content>
		<Popover.Header>
			<Popover.Title>Daily dose</Popover.Title>
			<Popover.Description><span data-bench-probe="popover">From tomorrow on, for the rest of the cycle.</span></Popover.Description>
		</Popover.Header>
	</Popover.Content>
</Popover.Root>`
		},
		tooltip: {
			imports: [ns('Tooltip', 'tooltip'), named('buttonVariants', 'button')],
			markup: `<Tooltip.Provider>
	<Tooltip.Root>
		<Tooltip.Trigger class={buttonVariants({ variant: 'outline' })}>Print</Tooltip.Trigger>
		<Tooltip.Content><p>Print the prescription</p></Tooltip.Content>
	</Tooltip.Root>
</Tooltip.Provider>`
		},
		tabs: {
			imports: [ns('Tabs', 'tabs')],
			markup: `<Tabs.Root value="summary" class="w-full max-w-md">
	<Tabs.List aria-label="Patient record">
		<Tabs.Trigger value="summary">Summary</Tabs.Trigger>
		<Tabs.Trigger value="treatments">Treatments</Tabs.Trigger>
		<Tabs.Trigger value="documents">Documents</Tabs.Trigger>
		<Tabs.Trigger value="billing">Billing</Tabs.Trigger>
	</Tabs.List>
	<Tabs.Content value="summary"><p>Last visit on 12 March.</p></Tabs.Content>
	<Tabs.Content value="treatments"><p data-bench-probe="tab-treatments">Three treatments, one in progress.</p></Tabs.Content>
	<Tabs.Content value="documents"><p>Twelve documents, all signed.</p></Tabs.Content>
	<Tabs.Content value="billing"><p>No invoices yet.</p></Tabs.Content>
</Tabs.Root>`
		},
		accordion: {
			imports: [ns('Accordion', 'accordion')],
			markup: `<Accordion.Root type="single" value="stimulation" class="w-full max-w-md">
	<Accordion.Item value="stimulation">
		<Accordion.Trigger>Stimulation</Accordion.Trigger>
		<Accordion.Content>Ten days of daily injections.</Accordion.Content>
	</Accordion.Item>
	<Accordion.Item value="retrieval">
		<Accordion.Trigger>Retrieval</Accordion.Trigger>
		<Accordion.Content>A short procedure under sedation.</Accordion.Content>
	</Accordion.Item>
	<Accordion.Item value="transfer">
		<Accordion.Trigger>Transfer</Accordion.Trigger>
		<Accordion.Content>Scheduled once the embryos are ready.</Accordion.Content>
	</Accordion.Item>
</Accordion.Root>`
		},
		table: table(10),
		badge: {
			imports: [named('Badge', 'badge')],
			markup: `<div style="display:flex;gap:8px">
	<Badge>Approved</Badge>
	<Badge variant="secondary">Pending</Badge>
	<Badge variant="destructive">Rejected</Badge>
	<Badge variant="outline">Draft</Badge>
</div>`
		},
		avatar: {
			imports: [ns('Avatar', 'avatar')],
			markup: `<div style="display:flex;gap:8px">
	<Avatar.Root><Avatar.Fallback>AR</Avatar.Fallback></Avatar.Root>
	<Avatar.Root><Avatar.Fallback>JO</Avatar.Fallback></Avatar.Root>
	<Avatar.Root><Avatar.Fallback>LF</Avatar.Fallback></Avatar.Root>
	<Avatar.Root><Avatar.Fallback>CN</Avatar.Fallback></Avatar.Root>
</div>`
		},
		alert: {
			imports: [ns('Alert', 'alert')],
			markup: `<Alert.Root class="max-w-md">
	<Alert.Title>Consent form missing</Alert.Title>
	<Alert.Description>The patient has not signed the consent. It is needed before the procedure.</Alert.Description>
</Alert.Root>`
		},
		progress: {
			imports: [named('Progress', 'progress'), named('Label', 'label')],
			markup: `<div style="display:flex;flex-direction:column;gap:8px;width:288px">
	<Label id="bench-export">Exporting records</Label>
	<Progress value={62} max={100} aria-labelledby="bench-export" />
</div>`
		},
		separator: {
			imports: [named('Separator', 'separator')],
			markup: `<div style="width:256px">
	<p>Patient record</p>
	<Separator class="my-3" />
	<p>Notes and results</p>
</div>`
		}
	},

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
