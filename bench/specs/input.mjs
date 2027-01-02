import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: {
		type: 'type',
		target: { css: 'input' },
		text: 'Ana',
		result: { value: '[data-bench] input' }
	},
	hk: {
		imports: [ns('Input', 'input')],
		markup: `<div style="display:flex;flex-direction:column;gap:4px;width:256px">
	<label for={uid}>Email {tick}</label>
	<Input.Root id={uid} type="email" placeholder="name@example.com" />
</div>`
	},
	'shadcn-svelte': {
		imports: ["import { Input } from '#lib/components/ui/input/index.js';", "import { Label } from '#lib/components/ui/label/index.js';"],
		markup: `<div style="display:flex;flex-direction:column;gap:4px;width:256px">
	<Label for={\`\${uid}-email\`}>Email {tick}</Label>
	<Input id={\`\${uid}-email\`} type="email" placeholder="name@example.com" />
</div>`
	},
	'shadcn-react': {
		imports: ["import { Input } from '@/components/ui/input';", "import { Label } from '@/components/ui/label';"],
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 256 }}>
	<Label htmlFor={\`\${uid}-email\`}>Email {tick}</Label>
	<Input id={\`\${uid}-email\`} type="email" placeholder="name@example.com" />
</div>`
	},
	'mui': {
		imports: ["import TextField from '@mui/material/TextField';"],
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 256 }}>
	<TextField id={\`\${uid}-email\`} type="email" label={\`Email \${tick}\`} placeholder="name@example.com" />
</div>`
	}
};
