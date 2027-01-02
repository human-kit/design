import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'switch', name: 'Show prices' },
		exact: false,
		result: { state: 'on' }
	},
	hk: {
		imports: [ns('Switch', 'switch')],
		markup: `<div style="display:flex;flex-direction:column;gap:12px">
	<Switch.Root label="Email reminders {tick}" checked />
	<Switch.Root label="Show prices" />
</div>`
	},
	'shadcn-svelte': {
		imports: ["import { Switch } from '#lib/components/ui/switch/index.js';", "import { Label } from '#lib/components/ui/label/index.js';"],
		markup: `<div style="display:flex;flex-direction:column;gap:12px">
	<div class="flex items-center gap-3">
		<Switch id={\`\${uid}-reminders\`} checked />
		<Label for={\`\${uid}-reminders\`}>Email reminders {tick}</Label>
	</div>
	<div class="flex items-center gap-3">
		<Switch id={\`\${uid}-prices\`} />
		<Label for={\`\${uid}-prices\`}>Show prices</Label>
	</div>
</div>`
	},
	'shadcn-react': {
		imports: ["import { Switch } from '@/components/ui/switch';", "import { Label } from '@/components/ui/label';"],
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
	<div className="flex items-center gap-3">
		<Switch id={\`\${uid}-reminders\`} defaultChecked />
		<Label htmlFor={\`\${uid}-reminders\`}>Email reminders {tick}</Label>
	</div>
	<div className="flex items-center gap-3">
		<Switch id={\`\${uid}-prices\`} />
		<Label htmlFor={\`\${uid}-prices\`}>Show prices</Label>
	</div>
</div>`
	},
	'mui': {
		imports: ["import FormControlLabel from '@mui/material/FormControlLabel';", "import FormGroup from '@mui/material/FormGroup';", "import Switch from '@mui/material/Switch';"],
		markup: `<FormGroup>
	<FormControlLabel control={<Switch defaultChecked />} label={\`Email reminders \${tick}\`} />
	<FormControlLabel control={<Switch />} label="Show prices" />
</FormGroup>`
	}
};
