import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'drag',
		target: { role: 'slider' },
		by: { x: 60, y: 0 },
		result: { text: '[data-bench-probe="weight"]' }
	},
	hk: {
		imports: [ns('Slider', 'slider')],
		script: `let weight = $state(72);`,
		markup: `<div style="width:288px">
	<Slider.Root label="Weight {tick}" bind:value={weight} min={30} max={150} />
</div>
<p data-bench-probe="weight">{weight}</p>`
	},
	'shadcn-svelte': {
		imports: ["import { Slider } from '#lib/components/ui/slider/index.js';", "import { Label } from '#lib/components/ui/label/index.js';"],
		script: `let weight = $state(72);`,
		markup: `<div style="display:flex;flex-direction:column;gap:8px;width:288px">
	<Label id={\`\${uid}-weight\`}>Weight {tick}</Label>
	<Slider type="single" bind:value={weight} min={30} max={150} aria-labelledby={\`\${uid}-weight\`} />
</div>
<p data-bench-probe="weight">{weight}</p>`
	},
	'shadcn-react': {
		imports: ["import { Slider } from '@/components/ui/slider';", "import { Label } from '@/components/ui/label';"],
		hooks: `const [weight, setWeight] = useState([72]);`,
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 288 }}>
	<Label id={\`\${uid}-weight\`}>Weight {tick}</Label>
	<Slider value={weight} onValueChange={setWeight} min={30} max={150} aria-labelledby={\`\${uid}-weight\`} />
</div>
<p data-bench-probe="weight">{weight[0]}</p>`
	},
	'mui': {
		imports: ["import Slider from '@mui/material/Slider';", "import Typography from '@mui/material/Typography';"],
		hooks: `const [weight, setWeight] = useState(72);`,
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 288 }}>
	<Typography id={\`\${uid}-weight\`}>Weight {tick}</Typography>
	<Slider value={weight} onChange={(_, value) => setWeight(value as number)} min={30} max={150} aria-labelledby={\`\${uid}-weight\`} />
</div>
<p data-bench-probe="weight">{weight}</p>`
	}
};
