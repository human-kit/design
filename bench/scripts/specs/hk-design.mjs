// @human-kit/design fixtures: the markup each page renders, written the way the kit's docs do.

const ui = (name) => `#lib/components/ui/${name}/index.ts`;
const ns = (alias, name) => `import * as ${alias} from '${ui(name)}';`;

export default {
	framework: 'svelte',
	dataImport: '#lib/bench/data.ts',
	harnessImport: '#lib/bench/harness.svelte.ts',

	components: {
		button: {
			imports: [ns('Button', 'button')],
			markup: `<div style="display:flex;gap:12px">
	<Button.Root>Save</Button.Root>
	<Button.Root variant="outline">Cancel</Button.Root>
	<Button.Root variant="ghost">Delete</Button.Root>
</div>`
		},
		input: {
			imports: [ns('Input', 'input')],
			markup: `<div style="display:flex;flex-direction:column;gap:4px;width:256px">
	<label for="bench-email">Email</label>
	<Input.Root id="bench-email" type="email" placeholder="name@example.com" />
</div>`
		},
		textarea: {
			imports: [ns('Textarea', 'textarea')],
			markup: `<div style="display:flex;flex-direction:column;gap:4px;width:320px">
	<label for="bench-notes">Notes</label>
	<Textarea.Root id="bench-notes" placeholder="Write a note" />
</div>`
		},
		checkbox: {
			imports: [ns('Checkbox', 'checkbox')],
			markup: `<div style="display:flex;flex-direction:column;gap:12px">
	<Checkbox.Root label="Send a copy" checked />
	<Checkbox.Root label="Charge the visit" />
</div>`
		},
		'radio-group': {
			imports: [ns('Field', 'field'), ns('RadioGroup', 'radio-group')],
			script: `let payer = $state('insurer');`,
			markup: `<Field.Root label="Who pays" group>
	{#snippet children(control)}
		<RadioGroup.Root {...control} bind:value={payer}>
			<RadioGroup.Item value="patient" label="Patient" />
			<RadioGroup.Item value="insurer" label="Insurer" />
			<RadioGroup.Item value="clinic" label="Clinic" />
		</RadioGroup.Root>
	{/snippet}
</Field.Root>`
		},
		switch: {
			imports: [ns('Switch', 'switch')],
			markup: `<div style="display:flex;flex-direction:column;gap:12px">
	<Switch.Root label="Email reminders" checked />
	<Switch.Root label="Show prices" />
</div>`
		},
		slider: {
			imports: [ns('Slider', 'slider')],
			script: `let weight = $state(72);`,
			markup: `<div style="width:288px">
	<Slider.Root label="Weight" bind:value={weight} min={30} max={150} />
</div>`
		},
		select: {
			imports: [ns('Select', 'select')],
			data: ['FRUITS'],
			script: `let fruit = $state<string | number | null>('apple');`,
			markup: `<Select.Root bind:value={fruit} name="fruit" items={FRUITS} class="w-64">
	<Select.Label>Fruit</Select.Label>
	<Select.Trigger />
	<Select.Content>
		{#each FRUITS as option (option.id)}
			<Select.Item id={option.id}>{option.label}</Select.Item>
		{/each}
	</Select.Content>
</Select.Root>`
		},
		combobox: {
			imports: [ns('Combobox', 'combobox')],
			data: ['FRUITS'],
			script: `let pick = $state<string | number | null | (string | number)[]>(null);`,
			markup: `<Combobox.Root class="w-64" aria-label="Fruit" placeholder="Search a fruit" bind:value={pick}>
	{#each FRUITS as option (option.id)}
		<Combobox.Item id={option.id}>{option.label}</Combobox.Item>
	{/each}
</Combobox.Root>`
		},
		menu: {
			imports: [ns('Menu', 'menu')],
			markup: `<Menu.Root>
	<Menu.Trigger>Actions</Menu.Trigger>
	<Menu.Content>
		<Menu.Item>Edit</Menu.Item>
		<Menu.Item>Duplicate</Menu.Item>
		<Menu.Item>Print</Menu.Item>
		<Menu.Separator />
		<Menu.Item intent="danger">Delete</Menu.Item>
	</Menu.Content>
</Menu.Root>`
		},
		dialog: {
			imports: [`import { buttonVariants } from '${ui('button')}';`, ns('Dialog', 'dialog')],
			markup: `<Dialog.Root>
	<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Delete project</Dialog.Trigger>
	<Dialog.Content size="sm">
		<Dialog.Header>
			<Dialog.Title>Delete the project?</Dialog.Title>
			<Dialog.Description>This removes the project and all of its data.</Dialog.Description>
		</Dialog.Header>
		<Dialog.Footer>
			<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
			<Dialog.Close class={buttonVariants({ intent: 'danger' })}>Delete</Dialog.Close>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>`
		},
		popover: {
			imports: [ns('Popover', 'popover')],
			markup: `<Popover.Root>
	<Popover.Trigger>Adjust dose</Popover.Trigger>
	<Popover.Content>
		<Popover.Header>
			<Popover.Title>Daily dose</Popover.Title>
			<Popover.Description><span data-bench-probe="popover">From tomorrow on, for the rest of the cycle.</span></Popover.Description>
		</Popover.Header>
	</Popover.Content>
</Popover.Root>`
		},
		tooltip: {
			imports: [ns('Button', 'button'), ns('Tooltip', 'tooltip')],
			script: `let printButton = $state<HTMLButtonElement | null>(null);`,
			markup: `<Button.Root variant="outline" bind:element={printButton}>Print</Button.Root>
<Tooltip.Root anchor={printButton} text="Print the prescription" />`
		},
		tabs: {
			imports: [ns('Tabs', 'tabs')],
			markup: `<Tabs.Root value="summary" class="w-full max-w-md">
	<Tabs.List aria-label="Patient record">
		<Tabs.Tab value="summary">Summary</Tabs.Tab>
		<Tabs.Tab value="treatments">Treatments</Tabs.Tab>
		<Tabs.Tab value="documents">Documents</Tabs.Tab>
		<Tabs.Tab value="billing">Billing</Tabs.Tab>
	</Tabs.List>
	<Tabs.Panel value="summary"><p>Last visit on 12 March.</p></Tabs.Panel>
	<Tabs.Panel value="treatments"><p data-bench-probe="tab-treatments">Three treatments, one in progress.</p></Tabs.Panel>
	<Tabs.Panel value="documents"><p>Twelve documents, all signed.</p></Tabs.Panel>
	<Tabs.Panel value="billing"><p>No invoices yet.</p></Tabs.Panel>
</Tabs.Root>`
		},
		accordion: {
			imports: [ns('Accordion', 'accordion')],
			markup: `<Accordion.Root value={['stimulation']} class="w-full max-w-md">
	<Accordion.Item value="stimulation">
		<Accordion.Trigger>Stimulation</Accordion.Trigger>
		<Accordion.Panel>Ten days of daily injections.</Accordion.Panel>
	</Accordion.Item>
	<Accordion.Item value="retrieval">
		<Accordion.Trigger>Retrieval</Accordion.Trigger>
		<Accordion.Panel>A short procedure under sedation.</Accordion.Panel>
	</Accordion.Item>
	<Accordion.Item value="transfer">
		<Accordion.Trigger>Transfer</Accordion.Trigger>
		<Accordion.Panel>Scheduled once the embryos are ready.</Accordion.Panel>
	</Accordion.Item>
</Accordion.Root>`
		},
		table: {
			imports: [ns('Table', 'table')],
			data: ['makeRows'],
			script: `const tableRows = makeRows(10);`,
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
		},
		badge: {
			imports: [ns('Badge', 'badge')],
			markup: `<div style="display:flex;gap:8px">
	<Badge.Root tone="green">Approved</Badge.Root>
	<Badge.Root tone="orange">Pending</Badge.Root>
	<Badge.Root tone="red">Rejected</Badge.Root>
	<Badge.Root tone="gray">Draft</Badge.Root>
</div>`
		},
		avatar: {
			imports: [ns('Avatar', 'avatar')],
			markup: `<div style="display:flex;gap:8px">
	<Avatar.Root name="Ana Ruiz" />
	<Avatar.Root name="Julián Ortega" />
	<Avatar.Root name="Lucía Fernández" />
	<Avatar.Root name="Clínica Norte" />
</div>`
		},
		alert: {
			imports: [ns('Alert', 'alert')],
			markup: `<Alert.Root tone="warning" title="Consent form missing" class="max-w-md">
	The patient has not signed the consent. It is needed before the procedure.
</Alert.Root>`
		},
		progress: {
			imports: [ns('Progress', 'progress')],
			markup: `<div style="width:288px">
	<Progress.Root label="Exporting records" value={62} />
</div>`
		},
		separator: {
			imports: [ns('Separator', 'separator')],
			markup: `<div style="width:256px">
	<p>Patient record</p>
	<Separator.Root />
	<p>Notes and results</p>
</div>`
		}
	},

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
