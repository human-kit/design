import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: {
		type: 'type',
		target: { css: 'textarea' },
		text: 'Ana',
		result: { value: '[data-bench] textarea' }
	},
	hk: {
		imports: [ns('Textarea', 'textarea')],
		markup: `<div style="display:flex;flex-direction:column;gap:4px;width:320px">
	<label for={uid}>Notes {tick}</label>
	<Textarea.Root id={uid} placeholder="Write a note" />
</div>`
	},
	'shadcn-svelte': {
		imports: ["import { Textarea } from '#lib/components/ui/textarea/index.js';", "import { Label } from '#lib/components/ui/label/index.js';"],
		markup: `<div style="display:flex;flex-direction:column;gap:4px;width:320px">
	<Label for={\`\${uid}-notes\`}>Notes {tick}</Label>
	<Textarea id={\`\${uid}-notes\`} placeholder="Write a note" />
</div>`
	},
	'shadcn-react': {
		imports: ["import { Textarea } from '@/components/ui/textarea';", "import { Label } from '@/components/ui/label';"],
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 320 }}>
	<Label htmlFor={\`\${uid}-notes\`}>Notes {tick}</Label>
	<Textarea id={\`\${uid}-notes\`} placeholder="Write a note" />
</div>`
	},
	'mui': {
		imports: ["import TextField from '@mui/material/TextField';"],
		markup: `<div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 320 }}>
	<TextField id={\`\${uid}-notes\`} label={\`Notes \${tick}\`} placeholder="Write a note" multiline minRows={3} />
</div>`
	}
};
