// shadcn/ui fixtures (React, Radix base), written after the examples in its docs.

const ui = (names, name) => `import { ${names} } from '@/components/ui/${name}';`;

const col = (gap, width) =>
	`style={{ display: 'flex', flexDirection: 'column', gap: ${gap}${width ? `, width: ${width}` : ''} }}`;

export default {
	framework: 'react',
	dataImport: '@/bench/data',

	components: {
		button: {
			imports: [ui('Button', 'button')],
			markup: `<div style={{ display: 'flex', gap: 12 }}>
	<Button>Save</Button>
	<Button variant="outline">Cancel</Button>
	<Button variant="ghost">Delete</Button>
</div>`
		},
		input: {
			imports: [ui('Input', 'input'), ui('Label', 'label')],
			markup: `<div ${col(4, 256)}>
	<Label htmlFor="bench-email">Email</Label>
	<Input id="bench-email" type="email" placeholder="name@example.com" />
</div>`
		},
		textarea: {
			imports: [ui('Textarea', 'textarea'), ui('Label', 'label')],
			markup: `<div ${col(4, 320)}>
	<Label htmlFor="bench-notes">Notes</Label>
	<Textarea id="bench-notes" placeholder="Write a note" />
</div>`
		},
		checkbox: {
			imports: [ui('Checkbox', 'checkbox'), ui('Label', 'label')],
			markup: `<div ${col(12)}>
	<div className="flex items-center gap-3">
		<Checkbox id="bench-copy" defaultChecked />
		<Label htmlFor="bench-copy">Send a copy</Label>
	</div>
	<div className="flex items-center gap-3">
		<Checkbox id="bench-charge" />
		<Label htmlFor="bench-charge">Charge the visit</Label>
	</div>
</div>`
		},
		'radio-group': {
			imports: [ui('RadioGroup, RadioGroupItem', 'radio-group'), ui('Label', 'label')],
			hooks: `const [payer, setPayer] = useState('insurer');`,
			markup: `<div ${col(8)}>
	<Label id="bench-payer">Who pays</Label>
	<RadioGroup value={payer} onValueChange={setPayer} aria-labelledby="bench-payer">
		<div className="flex items-center gap-3">
			<RadioGroupItem value="patient" id="bench-patient" />
			<Label htmlFor="bench-patient">Patient</Label>
		</div>
		<div className="flex items-center gap-3">
			<RadioGroupItem value="insurer" id="bench-insurer" />
			<Label htmlFor="bench-insurer">Insurer</Label>
		</div>
		<div className="flex items-center gap-3">
			<RadioGroupItem value="clinic" id="bench-clinic" />
			<Label htmlFor="bench-clinic">Clinic</Label>
		</div>
	</RadioGroup>
</div>`
		},
		switch: {
			imports: [ui('Switch', 'switch'), ui('Label', 'label')],
			markup: `<div ${col(12)}>
	<div className="flex items-center gap-3">
		<Switch id="bench-reminders" defaultChecked />
		<Label htmlFor="bench-reminders">Email reminders</Label>
	</div>
	<div className="flex items-center gap-3">
		<Switch id="bench-prices" />
		<Label htmlFor="bench-prices">Show prices</Label>
	</div>
</div>`
		},
		slider: {
			imports: [ui('Slider', 'slider'), ui('Label', 'label')],
			hooks: `const [weight, setWeight] = useState([72]);`,
			markup: `<div ${col(8, 288)}>
	<Label id="bench-weight">Weight</Label>
	<Slider value={weight} onValueChange={setWeight} min={30} max={150} aria-labelledby="bench-weight" />
</div>`
		},
		select: {
			imports: [
				ui('Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue', 'select'),
				ui('Label', 'label')
			],
			data: ['FRUITS'],
			hooks: `const [fruit, setFruit] = useState('apple');`,
			markup: `<div ${col(4)}>
	<Label id="bench-fruit">Fruit</Label>
	<Select name="fruit" value={fruit} onValueChange={setFruit}>
		<SelectTrigger className="w-64" aria-labelledby="bench-fruit">
			<SelectValue placeholder="Choose a fruit" />
		</SelectTrigger>
		<SelectContent>
			<SelectGroup>
				{FRUITS.map((option) => (
					<SelectItem key={option.id} value={option.id}>{option.label}</SelectItem>
				))}
			</SelectGroup>
		</SelectContent>
	</Select>
</div>`
		},
		combobox: combobox('FRUITS', 'Search a fruit', 'pick'),
		menu: {
			imports: [
				ui(
					'DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger',
					'dropdown-menu'
				),
				ui('Button', 'button')
			],
			markup: `<DropdownMenu>
	<DropdownMenuTrigger asChild>
		<Button variant="outline">Actions</Button>
	</DropdownMenuTrigger>
	<DropdownMenuContent>
		<DropdownMenuItem>Edit</DropdownMenuItem>
		<DropdownMenuItem>Duplicate</DropdownMenuItem>
		<DropdownMenuItem>Print</DropdownMenuItem>
		<DropdownMenuSeparator />
		<DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
	</DropdownMenuContent>
</DropdownMenu>`
		},
		dialog: {
			imports: [
				ui(
					'Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger',
					'dialog'
				),
				ui('Button', 'button')
			],
			markup: `<Dialog>
	<DialogTrigger asChild>
		<Button variant="outline">Delete project</Button>
	</DialogTrigger>
	<DialogContent className="sm:max-w-sm">
		<DialogHeader>
			<DialogTitle>Delete the project?</DialogTitle>
			<DialogDescription>This removes the project and all of its data.</DialogDescription>
		</DialogHeader>
		<DialogFooter>
			<DialogClose asChild>
				<Button variant="outline">Cancel</Button>
			</DialogClose>
			<Button variant="destructive">Delete</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>`
		},
		popover: {
			imports: [
				ui('Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger', 'popover'),
				ui('Button', 'button')
			],
			markup: `<Popover>
	<PopoverTrigger asChild>
		<Button variant="outline">Adjust dose</Button>
	</PopoverTrigger>
	<PopoverContent>
		<PopoverHeader>
			<PopoverTitle>Daily dose</PopoverTitle>
			<PopoverDescription><span data-bench-probe="popover">From tomorrow on, for the rest of the cycle.</span></PopoverDescription>
		</PopoverHeader>
	</PopoverContent>
</Popover>`
		},
		tooltip: {
			imports: [ui('Tooltip, TooltipContent, TooltipProvider, TooltipTrigger', 'tooltip'), ui('Button', 'button')],
			markup: `<TooltipProvider>
	<Tooltip>
		<TooltipTrigger asChild>
			<Button variant="outline">Print</Button>
		</TooltipTrigger>
		<TooltipContent><p>Print the prescription</p></TooltipContent>
	</Tooltip>
</TooltipProvider>`
		},
		tabs: {
			imports: [ui('Tabs, TabsContent, TabsList, TabsTrigger', 'tabs')],
			markup: `<Tabs defaultValue="summary" className="w-full max-w-md">
	<TabsList aria-label="Patient record">
		<TabsTrigger value="summary">Summary</TabsTrigger>
		<TabsTrigger value="treatments">Treatments</TabsTrigger>
		<TabsTrigger value="documents">Documents</TabsTrigger>
		<TabsTrigger value="billing">Billing</TabsTrigger>
	</TabsList>
	<TabsContent value="summary"><p>Last visit on 12 March.</p></TabsContent>
	<TabsContent value="treatments"><p data-bench-probe="tab-treatments">Three treatments, one in progress.</p></TabsContent>
	<TabsContent value="documents"><p>Twelve documents, all signed.</p></TabsContent>
	<TabsContent value="billing"><p>No invoices yet.</p></TabsContent>
</Tabs>`
		},
		accordion: {
			imports: [ui('Accordion, AccordionContent, AccordionItem, AccordionTrigger', 'accordion')],
			markup: `<Accordion type="single" collapsible defaultValue="stimulation" className="w-full max-w-md">
	<AccordionItem value="stimulation">
		<AccordionTrigger>Stimulation</AccordionTrigger>
		<AccordionContent>Ten days of daily injections.</AccordionContent>
	</AccordionItem>
	<AccordionItem value="retrieval">
		<AccordionTrigger>Retrieval</AccordionTrigger>
		<AccordionContent>A short procedure under sedation.</AccordionContent>
	</AccordionItem>
	<AccordionItem value="transfer">
		<AccordionTrigger>Transfer</AccordionTrigger>
		<AccordionContent>Scheduled once the embryos are ready.</AccordionContent>
	</AccordionItem>
</Accordion>`
		},
		table: table(10),
		badge: {
			imports: [ui('Badge', 'badge')],
			markup: `<div style={{ display: 'flex', gap: 8 }}>
	<Badge>Approved</Badge>
	<Badge variant="secondary">Pending</Badge>
	<Badge variant="destructive">Rejected</Badge>
	<Badge variant="outline">Draft</Badge>
</div>`
		},
		avatar: {
			imports: [ui('Avatar, AvatarFallback', 'avatar')],
			markup: `<div style={{ display: 'flex', gap: 8 }}>
	<Avatar><AvatarFallback>AR</AvatarFallback></Avatar>
	<Avatar><AvatarFallback>JO</AvatarFallback></Avatar>
	<Avatar><AvatarFallback>LF</AvatarFallback></Avatar>
	<Avatar><AvatarFallback>CN</AvatarFallback></Avatar>
</div>`
		},
		alert: {
			imports: [ui('Alert, AlertDescription, AlertTitle', 'alert')],
			markup: `<Alert className="max-w-md">
	<AlertTitle>Consent form missing</AlertTitle>
	<AlertDescription>The patient has not signed the consent. It is needed before the procedure.</AlertDescription>
</Alert>`
		},
		progress: {
			imports: [ui('Progress', 'progress'), ui('Label', 'label')],
			markup: `<div ${col(8, 288)}>
	<Label id="bench-export">Exporting records</Label>
	<Progress value={62} aria-labelledby="bench-export" />
</div>`
		},
		separator: {
			imports: [ui('Separator', 'separator')],
			markup: `<div style={{ width: 256 }}>
	<p>Patient record</p>
	<Separator className="my-3" />
	<p>Notes and results</p>
</div>`
		}
	},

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
