import { rx, sv } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'type',
		target: { css: 'input' },
		text: 'v',
		result: { count: '[data-bench] [role="option"]' }
	},
	hk: {
		imports: [ns('Autocomplete', 'autocomplete')],
		script: `const tests = ['Blood count', 'Blood glucose', 'Cholesterol', 'Ferritin', 'Hemoglobin A1c', 'Liver panel', 'Thyroid panel', 'Vitamin D'];`,
		markup: `<div class="bg-surface w-60 rounded-xl shadow-sm">
	<Autocomplete.Root>
		<Autocomplete.Input aria-label="Search tests" placeholder="Search tests {tick}" />
		<Autocomplete.List aria-label="Tests">
			{#each tests as test (test)}
				<Autocomplete.Item id={test}>{test}</Autocomplete.Item>
			{/each}
			<Autocomplete.Empty>No tests match</Autocomplete.Empty>
		</Autocomplete.List>
	</Autocomplete.Root>
</div>`
	},
	'shadcn-svelte': {
		imports: [sv('Command', 'command')],
		script: `const tests = ['Blood count', 'Blood glucose', 'Cholesterol', 'Ferritin', 'Hemoglobin A1c', 'Liver panel', 'Thyroid panel', 'Vitamin D'];`,
		markup: `<Command.Root class="w-60 rounded-xl border shadow-sm">
	<Command.Input aria-label="Search tests" placeholder="Search tests {tick}" />
	<Command.List>
		<Command.Empty>No tests match</Command.Empty>
		{#each tests as test (test)}
			<Command.Item value={test}>{test}</Command.Item>
		{/each}
	</Command.List>
</Command.Root>`
	},
	'shadcn-react': {
		imports: [rx('Command, CommandEmpty, CommandInput, CommandItem, CommandList', 'command')],
		module: `const tests = ['Blood count', 'Blood glucose', 'Cholesterol', 'Ferritin', 'Hemoglobin A1c', 'Liver panel', 'Thyroid panel', 'Vitamin D'];`,
		markup: `<Command className="w-60 rounded-xl border shadow-sm">
	<CommandInput aria-label="Search tests" placeholder={\`Search tests \${tick}\`} />
	<CommandList>
		<CommandEmpty>No tests match</CommandEmpty>
		{tests.map((test) => (
			<CommandItem key={test}>{test}</CommandItem>
		))}
	</CommandList>
</Command>`
	},
	mui: { na: 'MUI has no inline filtering list: Autocomplete is the popup combobox, measured there.' }
};
