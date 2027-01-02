import { rx, sv, svn, m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'checkbox', name: 'Hepatitis B' },
		result: { state: 'on' }
	},
	hk: {
		imports: [ns('Checkbox', 'checkbox'), ns('CheckboxGroup', 'checkbox-group'), ns('Field', 'field')],
		script: `let tests = $state<string[]>(['hiv']);`,
		markup: `<Field.Root label="Screening tests {tick}" description="Pick every test the lab will run." group>
	{#snippet children(control)}
		<CheckboxGroup.Root {...control} bind:value={tests}>
			<Checkbox.Root value="hiv" label="HIV" />
			<Checkbox.Root value="hepatitis-b" label="Hepatitis B" />
			<Checkbox.Root value="hepatitis-c" label="Hepatitis C" />
			<Checkbox.Root value="syphilis" label="Syphilis" />
		</CheckboxGroup.Root>
	{/snippet}
</Field.Root>`
	},
	'shadcn-svelte': {
		imports: [sv('Field', 'field'), svn('Checkbox', 'checkbox')],
		script: `const tests = ['HIV', 'Hepatitis B', 'Hepatitis C', 'Syphilis'];`,
		markup: `<Field.Set>
	<Field.Legend variant="label">Screening tests {tick}</Field.Legend>
	<Field.Description>Pick every test the lab will run.</Field.Description>
	<Field.Group class="gap-3">
		{#each tests as test, n (test)}
			<Field.Field orientation="horizontal">
				<Checkbox id="{uid}-{n}" checked={n === 0} />
				<Field.Label for="{uid}-{n}">{test}</Field.Label>
			</Field.Field>
		{/each}
	</Field.Group>
</Field.Set>`
	},
	'shadcn-react': {
		imports: [rx('Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet', 'field'), rx('Checkbox', 'checkbox')],
		module: `const tests = ['HIV', 'Hepatitis B', 'Hepatitis C', 'Syphilis'];`,
		markup: `<FieldSet>
	<FieldLegend variant="label">Screening tests {tick}</FieldLegend>
	<FieldDescription>Pick every test the lab will run.</FieldDescription>
	<FieldGroup className="gap-3">
		{tests.map((test, n) => (
			<Field key={test} orientation="horizontal">
				<Checkbox id={\`\${uid}-\${n}\`} defaultChecked={n === 0} />
				<FieldLabel htmlFor={\`\${uid}-\${n}\`}>{test}</FieldLabel>
			</Field>
		))}
	</FieldGroup>
</FieldSet>`
	},
	mui: {
		imports: [m('Checkbox'), m('FormControl'), m('FormControlLabel'), m('FormGroup'), m('FormHelperText'), m('FormLabel')],
		module: `const tests = ['HIV', 'Hepatitis B', 'Hepatitis C', 'Syphilis'];`,
		markup: `<FormControl component="fieldset">
	<FormLabel component="legend">Screening tests {tick}</FormLabel>
	<FormHelperText>Pick every test the lab will run.</FormHelperText>
	<FormGroup>
		{tests.map((test, n) => (
			<FormControlLabel key={test} control={<Checkbox defaultChecked={n === 0} />} label={test} />
		))}
	</FormGroup>
</FormControl>`
	}
};
