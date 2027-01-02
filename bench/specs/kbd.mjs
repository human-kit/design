import { rx, sv } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: { type: 'none', reason: 'A static key cap.' },
	hk: {
		imports: [ns('Kbd', 'kbd')],
		markup: `<p>Press <Kbd.Root keys={['Ctrl', 'K']} /> to find patient {tick}, or <Kbd.Root>Esc</Kbd.Root> to close.</p>`
	},
	'shadcn-svelte': {
		imports: [sv('Kbd', 'kbd')],
		markup: `<p>Press <Kbd.Group><Kbd.Root>Ctrl</Kbd.Root><Kbd.Root>K</Kbd.Root></Kbd.Group> to find patient {tick}, or <Kbd.Root>Esc</Kbd.Root> to close.</p>`
	},
	'shadcn-react': {
		imports: [rx('Kbd, KbdGroup', 'kbd')],
		markup: `<p>Press <KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup> to find patient {tick}, or <Kbd>Esc</Kbd> to close.</p>`
	},
	mui: { na: 'MUI ships no keyboard key.' }
};
