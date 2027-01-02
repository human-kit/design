import { ns } from './_hk.mjs';

export default {
	interaction: { type: 'none', reason: 'A reading; it changes with the value alone.' },
	hk: {
		imports: [ns('Progress', 'progress')],
		markup: `<div style="width:288px">
	<Progress.Root label="Exporting records" value={(62 + tick) % 100} />
</div>`
	},
	'shadcn-svelte': {
		imports: ["import { Progress } from '#lib/components/ui/progress/index.js';", "import { Label } from '#lib/components/ui/label/index.js';"],
		markup: `<div style="display:flex;flex-direction:column;gap:8px;width:288px">
	<Label id={\`\${uid}-export\`}>Exporting records</Label>
	<Progress value={(62 + tick) % 100} max={100} aria-labelledby={\`\${uid}-export\`} />
</div>`
	},
	'shadcn-react': {
		imports: ["import { Progress } from '@/components/ui/progress';", "import { Label } from '@/components/ui/label';"],
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 288 }}>
	<Label id={\`\${uid}-export\`}>Exporting records</Label>
	<Progress value={(62 + tick) % 100} aria-labelledby={\`\${uid}-export\`} />
</div>`
	},
	'mui': {
		imports: ["import LinearProgress from '@mui/material/LinearProgress';", "import Typography from '@mui/material/Typography';"],
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 288 }}>
	<Typography id={\`\${uid}-export\`}>Exporting records</Typography>
	<LinearProgress variant="determinate" value={(62 + tick) % 100} aria-labelledby={\`\${uid}-export\`} />
</div>`
	}
};
