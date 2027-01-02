import { ns } from './_hk.mjs';

export default {
	copies: 10,
	interaction: {
		type: 'click',
		target: { role: 'option', name: 'Cycle day' },
		result: { state: 'on' }
	},
	hk: {
		imports: [ns('TransferList', 'transfer-list')],
		script: `const columns = [
	{ id: 'name', label: 'Patient name' },
	{ id: 'dob', label: 'Date of birth' },
	{ id: 'cycle', label: 'Cycle day' },
	{ id: 'doctor', label: 'Doctor' },
	{ id: 'clinic', label: 'Clinic' },
	{ id: 'insurer', label: 'Insurer' }
];
let shown = $state(['name']);`,
		markup: `<TransferList.Root class="max-w-lg" aria-label="Table columns {tick}" items={columns} bind:value={shown} sourceLabel="Hidden" targetLabel="Shown" reorder />`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'The transfer list is a recipe in MUI docs, not a component.' }
};
