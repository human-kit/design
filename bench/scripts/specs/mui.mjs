// MUI (@mui/material) fixtures, written after the examples in its docs. Every component is
// imported from its own path, the form the docs show and the one that keeps the bundle small.

const m = (name) => `import ${name} from '@mui/material/${name}';`;

const col = (gap, width) =>
	`style={{ display: 'flex', flexDirection: 'column', gap: ${gap}${width ? `, width: ${width}` : ''} }}`;

export default {
	framework: 'react',
	dataImport: '../bench/data',

	components: {
		button: {
			imports: [m('Button')],
			markup: `<div style={{ display: 'flex', gap: 12 }}>
	<Button variant="contained">Save</Button>
	<Button variant="outlined">Cancel</Button>
	<Button variant="text">Delete</Button>
</div>`
		},
		input: {
			imports: [m('TextField')],
			markup: `<div ${col(4, 256)}>
	<TextField id="bench-email" type="email" label="Email" placeholder="name@example.com" />
</div>`
		},
		textarea: {
			imports: [m('TextField')],
			markup: `<div ${col(4, 320)}>
	<TextField id="bench-notes" label="Notes" placeholder="Write a note" multiline minRows={3} />
</div>`
		},
		checkbox: {
			imports: [m('Checkbox'), m('FormControlLabel'), m('FormGroup')],
			markup: `<FormGroup>
	<FormControlLabel control={<Checkbox defaultChecked />} label="Send a copy" />
	<FormControlLabel control={<Checkbox />} label="Charge the visit" />
</FormGroup>`
		},
		'radio-group': {
			imports: [m('FormControl'), m('FormControlLabel'), m('FormLabel'), m('Radio'), m('RadioGroup')],
			hooks: `const [payer, setPayer] = useState('insurer');`,
			markup: `<FormControl>
	<FormLabel id="bench-payer">Who pays</FormLabel>
	<RadioGroup aria-labelledby="bench-payer" name="payer" value={payer} onChange={(event) => setPayer(event.target.value)}>
		<FormControlLabel value="patient" control={<Radio />} label="Patient" />
		<FormControlLabel value="insurer" control={<Radio />} label="Insurer" />
		<FormControlLabel value="clinic" control={<Radio />} label="Clinic" />
	</RadioGroup>
</FormControl>`
		},
		switch: {
			imports: [m('FormControlLabel'), m('FormGroup'), m('Switch')],
			markup: `<FormGroup>
	<FormControlLabel control={<Switch defaultChecked />} label="Email reminders" />
	<FormControlLabel control={<Switch />} label="Show prices" />
</FormGroup>`
		},
		slider: {
			imports: [m('Slider'), m('Typography')],
			hooks: `const [weight, setWeight] = useState(72);`,
			markup: `<div ${col(8, 288)}>
	<Typography id="bench-weight">Weight</Typography>
	<Slider value={weight} onChange={(_, value) => setWeight(value as number)} min={30} max={150} aria-labelledby="bench-weight" />
</div>`
		},
		select: {
			imports: [m('FormControl'), m('InputLabel'), m('MenuItem'), m('Select')],
			data: ['FRUITS'],
			hooks: `const [fruit, setFruit] = useState('apple');`,
			markup: `<FormControl sx={{ width: 256 }}>
	<InputLabel id="bench-fruit">Fruit</InputLabel>
	<Select labelId="bench-fruit" label="Fruit" name="fruit" value={fruit} onChange={(event) => setFruit(event.target.value)}>
		{FRUITS.map((option) => (
			<MenuItem key={option.id} value={option.id}>{option.label}</MenuItem>
		))}
	</Select>
</FormControl>`
		},
		combobox: {
			imports: [m('Autocomplete'), m('TextField')],
			data: ['FRUITS'],
			markup: `<Autocomplete
	options={FRUITS}
	sx={{ width: 256 }}
	renderInput={(params) => <TextField {...params} label="Fruit" placeholder="Search a fruit" />}
/>`
		},
		menu: {
			imports: [m('Button'), m('Divider'), m('Menu'), m('MenuItem')],
			hooks: `const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
const closeMenu = () => setMenuAnchor(null);`,
			markup: `<>
	<Button
		variant="outlined"
		id="bench-actions"
		aria-controls={menuAnchor ? 'bench-actions-menu' : undefined}
		aria-haspopup="true"
		aria-expanded={menuAnchor ? 'true' : undefined}
		onClick={(event) => setMenuAnchor(event.currentTarget)}
	>
		Actions
	</Button>
	<Menu id="bench-actions-menu" anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu} slotProps={{ list: { 'aria-labelledby': 'bench-actions' } }}>
		<MenuItem onClick={closeMenu}>Edit</MenuItem>
		<MenuItem onClick={closeMenu}>Duplicate</MenuItem>
		<MenuItem onClick={closeMenu}>Print</MenuItem>
		<Divider />
		<MenuItem onClick={closeMenu} sx={{ color: 'error.main' }}>Delete</MenuItem>
	</Menu>
</>`
		},
		dialog: {
			imports: [
				m('Button'),
				m('Dialog'),
				m('DialogActions'),
				m('DialogContent'),
				m('DialogContentText'),
				m('DialogTitle')
			],
			hooks: `const [dialogOpen, setDialogOpen] = useState(false);`,
			markup: `<>
	<Button variant="outlined" onClick={() => setDialogOpen(true)}>Delete project</Button>
	<Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} aria-labelledby="bench-dialog-title" aria-describedby="bench-dialog-text">
		<DialogTitle id="bench-dialog-title">Delete the project?</DialogTitle>
		<DialogContent>
			<DialogContentText id="bench-dialog-text">This removes the project and all of its data.</DialogContentText>
		</DialogContent>
		<DialogActions>
			<Button onClick={() => setDialogOpen(false)}>Cancel</Button>
			<Button color="error" onClick={() => setDialogOpen(false)}>Delete</Button>
		</DialogActions>
	</Dialog>
</>`
		},
		popover: {
			imports: [m('Button'), m('Popover'), m('Typography')],
			hooks: `const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);`,
			markup: `<>
	<Button variant="outlined" onClick={(event) => setPopoverAnchor(event.currentTarget)}>Adjust dose</Button>
	<Popover
		open={Boolean(popoverAnchor)}
		anchorEl={popoverAnchor}
		onClose={() => setPopoverAnchor(null)}
		anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
	>
		<Typography sx={{ p: 2 }} component="div">
			<strong>Daily dose</strong>
			<br />
			<span data-bench-probe="popover">From tomorrow on, for the rest of the cycle.</span>
		</Typography>
	</Popover>
</>`
		},
		tooltip: {
			imports: [m('Button'), m('Tooltip')],
			markup: `<Tooltip title="Print the prescription">
	<Button variant="outlined">Print</Button>
</Tooltip>`
		},
		tabs: {
			imports: [m('Box'), m('Tab'), m('Tabs')],
			hooks: `const [tab, setTab] = useState(0);`,
			markup: `<Box sx={{ width: '100%', maxWidth: 448 }}>
	<Tabs value={tab} onChange={(_, value) => setTab(value)} aria-label="Patient record">
		<Tab label="Summary" id="bench-tab-0" aria-controls="bench-tabpanel-0" />
		<Tab label="Treatments" id="bench-tab-1" aria-controls="bench-tabpanel-1" />
		<Tab label="Documents" id="bench-tab-2" aria-controls="bench-tabpanel-2" />
		<Tab label="Billing" id="bench-tab-3" aria-controls="bench-tabpanel-3" />
	</Tabs>
	<div role="tabpanel" hidden={tab !== 0} id="bench-tabpanel-0" aria-labelledby="bench-tab-0">{tab === 0 && <Box sx={{ p: 3 }}><p>Last visit on 12 March.</p></Box>}</div>
	<div role="tabpanel" hidden={tab !== 1} id="bench-tabpanel-1" aria-labelledby="bench-tab-1">{tab === 1 && <Box sx={{ p: 3 }}><p data-bench-probe="tab-treatments">Three treatments, one in progress.</p></Box>}</div>
	<div role="tabpanel" hidden={tab !== 2} id="bench-tabpanel-2" aria-labelledby="bench-tab-2">{tab === 2 && <Box sx={{ p: 3 }}><p>Twelve documents, all signed.</p></Box>}</div>
	<div role="tabpanel" hidden={tab !== 3} id="bench-tabpanel-3" aria-labelledby="bench-tab-3">{tab === 3 && <Box sx={{ p: 3 }}><p>No invoices yet.</p></Box>}</div>
</Box>`
		},
		accordion: {
			imports: [
				m('Accordion'),
				m('AccordionDetails'),
				m('AccordionSummary'),
				`import ExpandMoreIcon from '@mui/icons-material/ExpandMore';`
			],
			markup: `<div style={{ width: '100%', maxWidth: 448 }}>
	<Accordion defaultExpanded>
		<AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="bench-acc-1" id="bench-acc-1-header">Stimulation</AccordionSummary>
		<AccordionDetails>Ten days of daily injections.</AccordionDetails>
	</Accordion>
	<Accordion>
		<AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="bench-acc-2" id="bench-acc-2-header">Retrieval</AccordionSummary>
		<AccordionDetails>A short procedure under sedation.</AccordionDetails>
	</Accordion>
	<Accordion>
		<AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="bench-acc-3" id="bench-acc-3-header">Transfer</AccordionSummary>
		<AccordionDetails>Scheduled once the embryos are ready.</AccordionDetails>
	</Accordion>
</div>`
		},
		table: table(10),
		badge: {
			imports: [m('Chip')],
			markup: `<div style={{ display: 'flex', gap: 8 }}>
	<Chip size="small" color="success" label="Approved" />
	<Chip size="small" color="warning" label="Pending" />
	<Chip size="small" color="error" label="Rejected" />
	<Chip size="small" label="Draft" />
</div>`
		},
		avatar: {
			imports: [m('Avatar')],
			markup: `<div style={{ display: 'flex', gap: 8 }}>
	<Avatar>AR</Avatar>
	<Avatar>JO</Avatar>
	<Avatar>LF</Avatar>
	<Avatar>CN</Avatar>
</div>`
		},
		alert: {
			imports: [m('Alert'), m('AlertTitle')],
			markup: `<Alert severity="warning" sx={{ maxWidth: 448 }}>
	<AlertTitle>Consent form missing</AlertTitle>
	The patient has not signed the consent. It is needed before the procedure.
</Alert>`
		},
		progress: {
			imports: [m('LinearProgress'), m('Typography')],
			markup: `<div ${col(8, 288)}>
	<Typography id="bench-export">Exporting records</Typography>
	<LinearProgress variant="determinate" value={62} aria-labelledby="bench-export" />
</div>`
		},
		separator: {
			imports: [m('Divider')],
			markup: `<div style={{ width: 256 }}>
	<p>Patient record</p>
	<Divider sx={{ my: 1.5 }} />
	<p>Notes and results</p>
</div>`
		}
	},

	stress: {
		'buttons-500': {
			imports: [m('Button')],
			data: ['makeLabels'],
			module: `const buttonLabels = makeLabels('Button', 500);`,
			markup: `<div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
	{buttonLabels.map((label) => (
		<Button key={label} variant="contained">{label}</Button>
	))}
</div>`
		},
		'inputs-200': {
			imports: [m('TextField')],
			data: ['makeLabels'],
			module: `const inputLabels = makeLabels('Field', 200);`,
			markup: `<div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 200px)', gap: 8 }}>
	{inputLabels.map((label) => (
		<TextField key={label} size="small" placeholder={label} slotProps={{ htmlInput: { 'aria-label': label } }} />
	))}
</div>`
		},
		'select-1000': selectStress(1000),
		'select-5000': selectStress(5000),
		'combobox-1000': comboboxStress(1000),
		'combobox-5000': comboboxStress(5000),
		'checkbox-200': {
			imports: [m('Checkbox'), m('FormControlLabel')],
			data: ['makeLabels'],
			module: `const checkLabels = makeLabels('Item', 200);`,
			hooks: `const [checked, setChecked] = useState<boolean[]>(() => checkLabels.map(() => false));
const checkedCount = checked.filter(Boolean).length;`,
			markup: `<form>
	<p data-bench-probe="count">{checkedCount} selected</p>
	<div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 200px)', gap: 8 }}>
		{checkLabels.map((label, index) => (
			<FormControlLabel
				key={label}
				label={label}
				control={
					<Checkbox
						checked={checked[index]}
						onChange={(event) =>
							setChecked((previous) => {
								const next = [...previous];
								next[index] = event.target.checked;
								return next;
							})
						}
					/>
				}
			/>
		))}
	</div>
</form>`
		},
		'table-100': table(100)
	}
};

function table(count) {
	return {
		imports: [
			m('Paper'),
			m('Table'),
			m('TableBody'),
			m('TableCell'),
			m('TableContainer'),
			m('TableHead'),
			m('TableRow')
		],
		data: ['makeRows'],
		module: `const tableRows${count} = makeRows(${count});`,
		markup: `<TableContainer component={Paper}>
	<Table aria-label="Patients">
		<TableHead>
			<TableRow>
				<TableCell>Patient</TableCell>
				<TableCell>Status</TableCell>
				<TableCell>Doctor</TableCell>
				<TableCell align="right">Balance</TableCell>
			</TableRow>
		</TableHead>
		<TableBody>
			{tableRows${count}.map((row) => (
				<TableRow key={row.id}>
					<TableCell component="th" scope="row">{row.name}</TableCell>
					<TableCell>{row.status}</TableCell>
					<TableCell>{row.doctor}</TableCell>
					<TableCell align="right">{row.balance}</TableCell>
				</TableRow>
			))}
		</TableBody>
	</Table>
</TableContainer>`
	};
}

function selectStress(count) {
	return {
		imports: [m('FormControl'), m('InputLabel'), m('MenuItem'), m('Select')],
		data: ['makeOptions'],
		module: `const options = makeOptions(${count});`,
		hooks: `const [chosen, setChosen] = useState('');`,
		markup: `<FormControl sx={{ width: 256 }}>
	<InputLabel id="bench-option">Option</InputLabel>
	<Select labelId="bench-option" label="Option" name="option" value={chosen} onChange={(event) => setChosen(event.target.value)}>
		{options.map((option) => (
			<MenuItem key={option.id} value={option.id}>{option.label}</MenuItem>
		))}
	</Select>
</FormControl>`
	};
}

function comboboxStress(count) {
	return {
		imports: [m('Autocomplete'), m('TextField')],
		data: ['makeOptions'],
		module: `const options = makeOptions(${count});`,
		markup: `<Autocomplete
	options={options}
	sx={{ width: 256 }}
	renderInput={(params) => <TextField {...params} label="Option" placeholder="Search an option" />}
/>`
	};
}
