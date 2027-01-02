import { rx, svn, m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: { type: 'none', reason: 'A loading animation.' },
	hk: {
		imports: [ns('Spinner', 'spinner')],
		markup: `<Spinner.Root label="Loading the patient's history {tick}" />`
	},
	'shadcn-svelte': {
		imports: [svn('Spinner', 'spinner')],
		markup: `<Spinner aria-label="Loading the patient's history {tick}" />`
	},
	'shadcn-react': {
		imports: [rx('Spinner', 'spinner')],
		markup: `<Spinner aria-label={\`Loading the patient's history \${tick}\`} />`
	},
	mui: {
		imports: [m('CircularProgress')],
		markup: `<CircularProgress aria-label={\`Loading the patient's history \${tick}\`} />`
	}
};
