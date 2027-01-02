// MUI (@mui/material) fixtures, written after the examples in its docs. Every component is
// imported from its own path, the form the docs show and the one that keeps the bundle small.

const m = (name) => `import ${name} from '@mui/material/${name}';`;

const col = (gap, width) =>
	`style={{ display: 'flex', flexDirection: 'column', gap: ${gap}${width ? `, width: ${width}` : ''} }}`;

export default {
	framework: 'react',
	dataImport: '../bench/data',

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
