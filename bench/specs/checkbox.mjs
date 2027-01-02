import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'checkbox', name: 'Charge the visit' },
		result: { state: 'on' }
	},
	hk: {
		imports: [ns('Checkbox', 'checkbox')],
		markup: `<div style="display:flex;flex-direction:column;gap:12px">
	<Checkbox.Root label="Send a copy {tick}" checked />
	<Checkbox.Root label="Charge the visit" />
</div>`
	},
	'shadcn-svelte': {
		imports: ["import { Checkbox } from '#lib/components/ui/checkbox/index.js';", "import { Label } from '#lib/components/ui/label/index.js';"],
		markup: `<div style="display:flex;flex-direction:column;gap:12px">
	<div class="flex items-center gap-3">
		<Checkbox id={\`\${uid}-copy\`} checked />
		<Label for={\`\${uid}-copy\`}>Send a copy {tick}</Label>
	</div>
	<div class="flex items-center gap-3">
		<Checkbox id={\`\${uid}-charge\`} />
		<Label for={\`\${uid}-charge\`}>Charge the visit</Label>
	</div>
</div>`
	},
	'shadcn-react': {
		imports: ["import { Checkbox } from '@/components/ui/checkbox';", "import { Label } from '@/components/ui/label';"],
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
	<div className="flex items-center gap-3">
		<Checkbox id={\`\${uid}-copy\`} defaultChecked />
		<Label htmlFor={\`\${uid}-copy\`}>Send a copy {tick}</Label>
	</div>
	<div className="flex items-center gap-3">
		<Checkbox id={\`\${uid}-charge\`} />
		<Label htmlFor={\`\${uid}-charge\`}>Charge the visit</Label>
	</div>
</div>`
	},
	'mui': {
		imports: ["import Checkbox from '@mui/material/Checkbox';", "import FormControlLabel from '@mui/material/FormControlLabel';", "import FormGroup from '@mui/material/FormGroup';"],
		markup: `<FormGroup>
	<FormControlLabel control={<Checkbox defaultChecked />} label={\`Send a copy \${tick}\`} />
	<FormControlLabel control={<Checkbox />} label="Charge the visit" />
</FormGroup>`
	}
};
