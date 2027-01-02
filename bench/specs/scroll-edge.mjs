import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'scroll',
		target: { css: '[data-bench-probe="edge-item"]' },
		by: { x: 0, y: 200 },
		result: { scrolled: '[data-bench-probe="edge-item"]' }
	},
	hk: {
		imports: [ns('ScrollArea', 'scroll-area'), ns('ScrollEdge', 'scroll-edge')],
		data: ['makeLabels'],
		script: `const messages = makeLabels('Message', 60);`,
		markup: `<ScrollArea.Root label="Inbox {tick}" class="bg-surface h-72 w-80 rounded-xl">
	<ScrollEdge.Root class="px-4 py-3"><p>Inbox</p></ScrollEdge.Root>
	<ul>
		{#each messages as message (message)}
			<li class="px-4 py-3" data-bench-probe="edge-item">{message}</li>
		{/each}
	</ul>
	<ScrollEdge.Root side="bottom" class="px-4 py-3"><p>60 messages</p></ScrollEdge.Root>
</ScrollArea.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
