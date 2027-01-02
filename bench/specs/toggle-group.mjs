import { rx, lucide, sv, svIcon, m, def } from './_compare.mjs';
import { icon, ns } from './_hk.mjs';

export default {
	copies: 50,
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Italic' },
		result: { state: 'on' }
	},
	hk: {
		imports: [ns('ToggleGroup', 'toggle-group'), icon('Bold', 'bold'), icon('Italic', 'italic'), icon('Underline', 'underline')],
		markup: `<ToggleGroup.Root selectionMode="multiple" size="icon" defaultValue={['bold']} aria-label="Text style {tick}">
	<ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
	<ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
	<ToggleGroup.Item value="underline" aria-label="Underline"><Underline /></ToggleGroup.Item>
</ToggleGroup.Root>`
	},
	'shadcn-svelte': {
		imports: [sv('ToggleGroup', 'toggle-group'), svIcon('Bold', 'bold'), svIcon('Italic', 'italic'), svIcon('Underline', 'underline')],
		script: `let marks = $state(['bold']);`,
		markup: `<ToggleGroup.Root type="multiple" bind:value={marks} aria-label="Text style {tick}">
	<ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
	<ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
	<ToggleGroup.Item value="underline" aria-label="Underline"><Underline /></ToggleGroup.Item>
</ToggleGroup.Root>`
	},
	'shadcn-react': {
		imports: [rx('ToggleGroup, ToggleGroupItem', 'toggle-group'), lucide('Bold, Italic, Underline')],
		markup: `<ToggleGroup type="multiple" defaultValue={['bold']} aria-label={\`Text style \${tick}\`}>
	<ToggleGroupItem value="bold" aria-label="Bold"><Bold /></ToggleGroupItem>
	<ToggleGroupItem value="italic" aria-label="Italic"><Italic /></ToggleGroupItem>
	<ToggleGroupItem value="underline" aria-label="Underline"><Underline /></ToggleGroupItem>
</ToggleGroup>`
	},
	mui: {
		imports: [m('ToggleButton'), m('ToggleButtonGroup'), def('FormatBoldIcon', '@mui/icons-material/FormatBold'), def('FormatItalicIcon', '@mui/icons-material/FormatItalic'), def('FormatUnderlinedIcon', '@mui/icons-material/FormatUnderlined')],
		hooks: `const [marks, setMarks] = useState(['bold']);`,
		markup: `<ToggleButtonGroup value={marks} onChange={(_, value) => setMarks(value)} aria-label={\`Text style \${tick}\`}>
	<ToggleButton value="bold" aria-label="Bold"><FormatBoldIcon /></ToggleButton>
	<ToggleButton value="italic" aria-label="Italic"><FormatItalicIcon /></ToggleButton>
	<ToggleButton value="underline" aria-label="Underline"><FormatUnderlinedIcon /></ToggleButton>
</ToggleButtonGroup>`
	}
};
