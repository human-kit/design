import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { role: 'option', name: 'Rosario' },
		result: { state: 'on' }
	},
	hk: {
		imports: [ns('Listbox', 'listbox')],
		script: `const clinics = ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'La Plata'];`,
		markup: `<Listbox.Root aria-label="Clinic {tick}" defaultValue={['Córdoba']} class="w-48">
	{#each clinics as clinic (clinic)}
		<Listbox.Item id={clinic} data-bench-probe={clinic.toLowerCase()}>{clinic}</Listbox.Item>
	{/each}
</Listbox.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no standalone selection listbox.' },
	'shadcn-react': { na: 'shadcn ships no standalone selection listbox.' },
	mui: { na: 'MUI List is not a selection listbox.' }
};
