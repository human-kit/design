import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { css: '[aria-label*="#0ea5e9" i], [data-value="#0ea5e9"], [value="#0ea5e9"]' },
		result: { mutation: '[data-bench]' }
	},
	hk: {
		imports: [ns('ColorPicker', 'color-picker')],
		script: `let colour = $state('#4f46e5');`,
		markup: `<ColorPicker.Root
	label="Calendar colour {tick}"
	bind:value={colour}
	swatches={['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#64748b', '#171717']}
/>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
