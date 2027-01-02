import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'radio', name: 'Patient' },
		result: { state: 'on' }
	},
	hk: {
		imports: [ns('Field', 'field'), ns('RadioGroup', 'radio-group')],
		script: `let payer = $state('insurer');`,
		markup: `<Field.Root label="Who pays {tick}" group>
	{#snippet children(control)}
		<RadioGroup.Root {...control} bind:value={payer}>
			<RadioGroup.Item value="patient" label="Patient" />
			<RadioGroup.Item value="insurer" label="Insurer" />
			<RadioGroup.Item value="clinic" label="Clinic" />
		</RadioGroup.Root>
	{/snippet}
</Field.Root>`
	},
	'shadcn-svelte': {
		imports: ["import * as RadioGroup from '#lib/components/ui/radio-group/index.js';", "import { Label } from '#lib/components/ui/label/index.js';"],
		script: `let payer = $state('insurer');`,
		markup: `<div style="display:flex;flex-direction:column;gap:8px">
	<Label id={\`\${uid}-payer\`}>Who pays {tick}</Label>
	<RadioGroup.Root bind:value={payer} aria-labelledby={\`\${uid}-payer\`}>
		<div class="flex items-center gap-3">
			<RadioGroup.Item value="patient" id={\`\${uid}-patient\`} />
			<Label for={\`\${uid}-patient\`}>Patient</Label>
		</div>
		<div class="flex items-center gap-3">
			<RadioGroup.Item value="insurer" id={\`\${uid}-insurer\`} />
			<Label for={\`\${uid}-insurer\`}>Insurer</Label>
		</div>
		<div class="flex items-center gap-3">
			<RadioGroup.Item value="clinic" id={\`\${uid}-clinic\`} />
			<Label for={\`\${uid}-clinic\`}>Clinic</Label>
		</div>
	</RadioGroup.Root>
</div>`
	},
	'shadcn-react': {
		imports: ["import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';", "import { Label } from '@/components/ui/label';"],
		hooks: `const [payer, setPayer] = useState('insurer');`,
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
	<Label id={\`\${uid}-payer\`}>Who pays {tick}</Label>
	<RadioGroup value={payer} onValueChange={setPayer} aria-labelledby={\`\${uid}-payer\`}>
		<div className="flex items-center gap-3">
			<RadioGroupItem value="patient" id={\`\${uid}-patient\`} />
			<Label htmlFor={\`\${uid}-patient\`}>Patient</Label>
		</div>
		<div className="flex items-center gap-3">
			<RadioGroupItem value="insurer" id={\`\${uid}-insurer\`} />
			<Label htmlFor={\`\${uid}-insurer\`}>Insurer</Label>
		</div>
		<div className="flex items-center gap-3">
			<RadioGroupItem value="clinic" id={\`\${uid}-clinic\`} />
			<Label htmlFor={\`\${uid}-clinic\`}>Clinic</Label>
		</div>
	</RadioGroup>
</div>`
	},
	'mui': {
		imports: ["import FormControl from '@mui/material/FormControl';", "import FormControlLabel from '@mui/material/FormControlLabel';", "import FormLabel from '@mui/material/FormLabel';", "import Radio from '@mui/material/Radio';", "import RadioGroup from '@mui/material/RadioGroup';"],
		hooks: `const [payer, setPayer] = useState('insurer');`,
		markup: `<FormControl>
	<FormLabel id={\`\${uid}-payer\`}>Who pays {tick}</FormLabel>
	<RadioGroup aria-labelledby={\`\${uid}-payer\`} name="payer" value={payer} onChange={(event) => setPayer(event.target.value)}>
		<FormControlLabel value="patient" control={<Radio />} label="Patient" />
		<FormControlLabel value="insurer" control={<Radio />} label="Insurer" />
		<FormControlLabel value="clinic" control={<Radio />} label="Clinic" />
	</RadioGroup>
</FormControl>`
	}
};
