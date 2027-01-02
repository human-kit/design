import { ns } from './_hk.mjs';

export default {
	interaction: { type: 'none', reason: 'A reading; it changes with the value alone.' },
	hk: {
		imports: [ns('Meter', 'meter')],
		markup: `<div class="w-72">
	<Meter.Root label="Freezer B, straws" value={(64 + tick) % 100} />
</div>`
	},
	'shadcn-svelte': { na: 'shadcn ships no meter; Progress has other semantics.' },
	'shadcn-react': { na: 'shadcn ships no meter; Progress has other semantics.' },
	mui: { na: 'MUI ships no meter; LinearProgress has other semantics.' }
};
