import { m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'press',
		target: { css: 'input:not([type="hidden"])' },
		fill: 'AMH2',
		key: 'Enter',
		result: { text: '[data-bench-probe="tags"]' }
	},
	hk: {
		imports: [ns('TagsInput', 'tags-input')],
		script: `let studies = $state(['AMH', 'Ecografía']);`,
		markup: `<TagsInput.Root class="w-72" aria-label="Studies requested {tick}" placeholder="Add a study" bind:value={studies} />
<p data-bench-probe="tags">{studies.length}</p>`
	},
	'shadcn-svelte': { na: 'shadcn ships no free-text tags input.' },
	'shadcn-react': { na: 'shadcn ships no free-text tags input.' },
	mui: {
		imports: [m('Autocomplete'), m('TextField')],
		hooks: `const [studies, setStudies] = useState<string[]>(['AMH', 'Ecografía']);`,
		markup: `<>
	<Autocomplete
		multiple
		freeSolo
		options={[] as string[]}
		value={studies}
		onChange={(_, value) => setStudies(value)}
		sx={{ width: 288 }}
		renderInput={(params) => <TextField {...params} label={\`Studies requested \${tick}\`} placeholder="Add a study" />}
	/>
	<p data-bench-probe="tags">{studies.length}</p>
</>`
	}
};
