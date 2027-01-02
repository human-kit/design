// shadcn/ui fixtures (React, Radix base), written after the examples in its docs.

const ui = (names, name) => `import { ${names} } from '@/components/ui/${name}';`;

const col = (gap, width) =>
	`style={{ display: 'flex', flexDirection: 'column', gap: ${gap}${width ? `, width: ${width}` : ''} }}`;

export default {
	framework: 'react',
	dataImport: '@/bench/data',

	stress: {
		'buttons-500': {
			imports: [ui('Button', 'button')],
			data: ['makeLabels'],
			module: `const buttonLabels = makeLabels('Button', 500);`,
			markup: `<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
	{buttonLabels.map((label) => (
		<Button key={label}>{label}</Button>
	))}
</div>`
		},
		'inputs-200': {
			imports: [ui('Input', 'input')],
			data: ['makeLabels'],
			module: `const inputLabels = makeLabels('Field', 200);`,
			markup: `<div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 200px)', gap: 8 }}>
	{inputLabels.map((label) => (
		<Input key={label} aria-label={label} placeholder={label} />
	))}
</div>`
		},
		'select-1000': selectStress(1000),
		'select-5000': selectStress(5000),
		'combobox-1000': comboboxStress(1000),
		'combobox-5000': comboboxStress(5000),
		'checkbox-200': {
			imports: [ui('Checkbox', 'checkbox'), ui('Label', 'label')],
			data: ['makeLabels'],
			module: `const checkLabels = makeLabels('Item', 200);`,
			hooks: `const [checked, setChecked] = useState<boolean[]>(() => checkLabels.map(() => false));
const checkedCount = checked.filter(Boolean).length;`,
			markup: `<form>
	<p data-bench-probe="count">{checkedCount} selected</p>
	<div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 200px)', gap: 8 }}>
		{checkLabels.map((label, index) => (
			<div key={label} className="flex items-center gap-3">
				<Checkbox
					id={\`bench-item-\${index}\`}
					checked={checked[index]}
					onCheckedChange={(value) =>
						setChecked((previous) => {
							const next = [...previous];
							next[index] = value === true;
							return next;
						})
					}
				/>
				<Label htmlFor={\`bench-item-\${index}\`}>{label}</Label>
			</div>
		))}
	</div>
</form>`
		},
		'table-100': table(100)
	}
};

function table(count) {
	return {
		imports: [ui('Table, TableBody, TableCell, TableHead, TableHeader, TableRow', 'table')],
		data: ['makeRows'],
		module: `const tableRows${count} = makeRows(${count});`,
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
		{tableRows${count}.map((row) => (
			<TableRow key={row.id}>
				<TableCell>{row.name}</TableCell>
				<TableCell>{row.status}</TableCell>
				<TableCell>{row.doctor}</TableCell>
				<TableCell className="text-right">{row.balance}</TableCell>
			</TableRow>
		))}
	</TableBody>
</Table>`
	};
}

function selectStress(count) {
	return {
		imports: [
			ui('Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue', 'select'),
			ui('Label', 'label')
		],
		data: ['makeOptions'],
		module: `const options = makeOptions(${count});`,
		hooks: `const [chosen, setChosen] = useState<string>();`,
		markup: `<div ${col(4)}>
	<Label id="bench-option">Option</Label>
	<Select name="option" value={chosen} onValueChange={setChosen}>
		<SelectTrigger className="w-64" aria-labelledby="bench-option">
			<SelectValue placeholder="Choose an option" />
		</SelectTrigger>
		<SelectContent>
			<SelectGroup>
				{options.map((option) => (
					<SelectItem key={option.id} value={option.id}>{option.label}</SelectItem>
				))}
			</SelectGroup>
		</SelectContent>
	</Select>
</div>`
	};
}

function comboboxStress(count) {
	return {
		...combobox('options', 'Search an option', 'chosen'),
		data: ['makeOptions'],
		module: `const options = makeOptions(${count});`
	};
}

// The combobox of the docs: a Popover whose trigger is a button, holding a Command.
function combobox(list, placeholder, state) {
	const setter = `set${state[0].toUpperCase()}${state.slice(1)}`;
	return {
		imports: [
			`import { Check, ChevronsUpDown } from 'lucide-react';`,
			`import { cn } from '@/lib/utils';`,
			ui('Button', 'button'),
			ui('Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList', 'command'),
			ui('Popover, PopoverContent, PopoverTrigger', 'popover')
		],
		data: list === 'FRUITS' ? ['FRUITS'] : [],
		hooks: `const [${state}Open, ${setter}Open] = useState(false);
const [${state}, ${setter}] = useState('');`,
		markup: `<Popover open={${state}Open} onOpenChange={${setter}Open}>
	<PopoverTrigger asChild>
		<Button variant="outline" role="combobox" aria-expanded={${state}Open} className="w-64 justify-between">
			{${state} ? ${list}.find((option) => option.id === ${state})?.label : '${placeholder}'}
			<ChevronsUpDown className="opacity-50" />
		</Button>
	</PopoverTrigger>
	<PopoverContent className="w-64 p-0">
		<Command>
			<CommandInput placeholder="${placeholder}" className="h-9" />
			<CommandList>
				<CommandEmpty>No results.</CommandEmpty>
				<CommandGroup>
					{${list}.map((option) => (
						<CommandItem
							key={option.id}
							value={option.label}
							onSelect={() => {
								${setter}(option.id === ${state} ? '' : option.id);
								${setter}Open(false);
							}}
						>
							{option.label}
							<Check className={cn('ml-auto', ${state} === option.id ? 'opacity-100' : 'opacity-0')} />
						</CommandItem>
					))}
				</CommandGroup>
			</CommandList>
		</Command>
	</PopoverContent>
</Popover>`
	};
}
