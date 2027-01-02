import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: { type: 'none', reason: 'A loading animation.' },
	hk: {
		imports: [ns('Shimmer', 'shimmer')],
		markup: `<Shimmer.Root>
	<Shimmer.Text>Thinking {tick}</Shimmer.Text>
</Shimmer.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI has Skeleton, a block placeholder, not a text shimmer.' }
};
