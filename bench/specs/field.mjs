import { rx, sv, svn, m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'type',
		target: { css: 'input' },
		text: 'Ana',
		result: { value: '[data-bench] input' }
	},
	hk: {
		imports: [ns('Field', 'field'), ns('Input', 'input')],
		markup: `<Field.Root label="Full name {tick}" description="As on the identity card.">
	{#snippet children(control)}
		<Input.Root {...control} />
	{/snippet}
</Field.Root>`
	},
	'shadcn-svelte': {
		imports: [sv('Field', 'field'), svn('Input', 'input')],
		markup: `<Field.Field>
	<Field.Label for={uid}>Full name {tick}</Field.Label>
	<Input id={uid} />
	<Field.Description>As on the identity card.</Field.Description>
</Field.Field>`
	},
	'shadcn-react': {
		imports: [rx('Field, FieldDescription, FieldLabel', 'field'), rx('Input', 'input')],
		markup: `<Field>
	<FieldLabel htmlFor={uid}>Full name {tick}</FieldLabel>
	<Input id={uid} />
	<FieldDescription>As on the identity card.</FieldDescription>
</Field>`
	},
	mui: {
		imports: [m('TextField')],
		markup: `<TextField id={uid} label={\`Full name \${tick}\`} helperText="As on the identity card." />`
	}
};
