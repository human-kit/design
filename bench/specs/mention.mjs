import { named, ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'type',
		target: { css: 'textarea' },
		text: '@',
		result: { visible: '[role="listbox"]' }
	},
	hk: {
		imports: [ns('Mention', 'mention')],
		script: `const team = [
	{ id: 'lfernandez', label: 'Lucía Fernández' },
	{ id: 'mgimenez', label: 'Martín Giménez' },
	{ id: 'spereyra', label: 'Sofía Pereyra' },
	{ id: 'tacosta', label: 'Tomás Acosta' }
];
let comment = $state('');`,
		markup: `<Mention.Root triggers={[{ char: '@', items: team }]}>
	<Mention.Textarea aria-label="Comment" placeholder="Write a comment {tick}" bind:value={comment} />
	<Mention.Popup>
		<Mention.Empty />
		<Mention.List aria-label="Team">
			{#snippet children(person)}
				<Mention.Item item={person}>{person.label}</Mention.Item>
			{/snippet}
		</Mention.List>
	</Mention.Popup>
</Mention.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
