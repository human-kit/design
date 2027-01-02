import { ns } from './_hk.mjs';

export default {
	copies: 20,
	// The "+n" chip names what is hidden in a tooltip.
	interaction: {
		type: 'hover',
		target: { css: 'button' },
		result: { visible: '[role="tooltip"]' },
		delayMs: 600
	},
	hk: {
		imports: [ns('Badge', 'badge'), ns('OverflowRow', 'overflow-row')],
		script: `const tags = ['IVF', 'Frozen transfer', 'Donor eggs', 'PGT-A', 'ICSI', 'Second cycle'];`,
		markup: `<div class="w-72">
	<OverflowRow.Root items={tags} getKey={(tag) => tag} getLabel={(tag) => tag}>
		{#snippet children({ item })}
			<Badge.Root variant="outline" dot={false}>{item} {tick}</Badge.Root>
		{/snippet}
	</OverflowRow.Root>
</div>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
