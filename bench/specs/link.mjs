import { m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: { type: 'none', reason: 'A link to another page.' },
	hk: {
		imports: [ns('Link', 'link')],
		markup: `<p>Read the <Link.Root href="#consent">consent form {tick}</Link.Root> before your visit.</p>`
	},
	'shadcn-svelte': { na: 'shadcn ships no link component; its docs style a plain anchor.' },
	'shadcn-react': { na: 'shadcn ships no link component; its docs style a plain anchor.' },
	mui: {
		imports: [m('Link'), m('Typography')],
		markup: `<Typography>Read the <Link href="#consent">consent form {tick}</Link> before your visit.</Typography>`
	}
};
