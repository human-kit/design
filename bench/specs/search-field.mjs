import { rx, lucide, sv, svIcon, m, def } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: {
		type: 'type',
		target: { css: 'input' },
		text: 'Ana',
		result: { value: '[data-bench] input' }
	},
	hk: {
		imports: [ns('SearchField', 'search-field')],
		script: `let query = $state('');`,
		markup: `<SearchField.Root class="w-64" aria-label="Search patients {tick}" placeholder="Name or ID" bind:value={query} />`
	},
	'shadcn-svelte': {
		imports: [sv('InputGroup', 'input-group'), svIcon('Search', 'search')],
		script: `let query = $state('');`,
		markup: `<InputGroup.Root class="w-64">
	<InputGroup.Addon><Search /></InputGroup.Addon>
	<InputGroup.Input type="search" aria-label="Search patients {tick}" placeholder="Name or ID" bind:value={query} />
</InputGroup.Root>`
	},
	'shadcn-react': {
		imports: [rx('InputGroup, InputGroupAddon, InputGroupInput', 'input-group'), lucide('Search')],
		hooks: `const [query, setQuery] = useState('');`,
		markup: `<InputGroup className="w-64">
	<InputGroupAddon><Search /></InputGroupAddon>
	<InputGroupInput type="search" aria-label={\`Search patients \${tick}\`} placeholder="Name or ID" value={query} onChange={(event) => setQuery(event.target.value)} />
</InputGroup>`
	},
	mui: {
		imports: [m('InputAdornment'), m('TextField'), def('SearchIcon', '@mui/icons-material/Search')],
		hooks: `const [query, setQuery] = useState('');`,
		markup: `<TextField
	type="search"
	sx={{ width: 256 }}
	placeholder="Name or ID"
	value={query}
	onChange={(event) => setQuery(event.target.value)}
	slotProps={{ htmlInput: { 'aria-label': \`Search patients \${tick}\` }, input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> } }}
/>`
	}
};
