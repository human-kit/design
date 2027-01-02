import { ns } from './_hk.mjs';

export default {
	copies: 10,
	interaction: {
		type: 'type',
		target: { css: '[contenteditable="true"]' },
		text: 'Hello',
		result: { mutation: '[contenteditable="true"]' }
	},
	hk: {
		imports: [ns('Composer', 'composer')],
		markup: `<Composer.Root submitOn="mod+enter" placeholder="Leave a comment {tick}">
	<Composer.Toolbar>
		<Composer.Formats history />
	</Composer.Toolbar>
	<Composer.Content aria-label="Comment" minRows={3} />
</Composer.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
