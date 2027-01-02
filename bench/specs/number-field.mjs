import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'press',
		target: { css: 'input' },
		key: 'ArrowUp',
		result: { text: '[data-bench-probe="number"]' }
	},
	hk: {
		imports: [ns('Field', 'field'), ns('NumberField', 'number-field')],
		script: `let embryos = $state<number | null>(2);`,
		markup: `<Field.Root class="w-48" label="Embryos to transfer {tick}">
	{#snippet children(control)}
		<NumberField.Root {...control} bind:value={embryos} min={1} max={20} />
	{/snippet}
</Field.Root>
<p data-bench-probe="number">{embryos}</p>`
	},
	'shadcn-svelte': { na: 'shadcn ships no number field with steppers.' },
	'shadcn-react': { na: 'shadcn ships no number field with steppers.' },
	mui: { na: 'MUI documents a number field as a recipe over Base UI, not a component.' }
};
