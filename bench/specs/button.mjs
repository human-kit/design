import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: {
		type: 'click',
		target: { css: 'button' },
		result: { text: '[data-bench] button' }
	},
	hk: {
		imports: [ns('Button', 'button')],
		script: `let saved = $state(0);`,
		markup: `<div style="display:flex;gap:12px">
	<Button.Root onclick={() => (saved += 1)}>Save {saved + tick}</Button.Root>
	<Button.Root variant="outline">Cancel</Button.Root>
	<Button.Root variant="ghost">Delete</Button.Root>
</div>`
	},
	'shadcn-svelte': {
		imports: ["import { Button } from '#lib/components/ui/button/index.js';"],
		script: `let saved = $state(0);`,
		markup: `<div style="display:flex;gap:12px">
	<Button onclick={() => (saved += 1)}>Save {saved + tick}</Button>
	<Button variant="outline">Cancel</Button>
	<Button variant="ghost">Delete</Button>
</div>`
	},
	'shadcn-react': {
		imports: ["import { Button } from '@/components/ui/button';"],
		hooks: `const [saved, setSaved] = useState(0);`,
		markup: `<div style={{ display: 'flex', gap: 12 }}>
	<Button onClick={() => setSaved(saved + 1)}>Save {saved + tick}</Button>
	<Button variant="outline">Cancel</Button>
	<Button variant="ghost">Delete</Button>
</div>`
	},
	'mui': {
		imports: ["import Button from '@mui/material/Button';"],
		hooks: `const [saved, setSaved] = useState(0);`,
		markup: `<div style={{ display: 'flex', gap: 12 }}>
	<Button variant="contained" onClick={() => setSaved(saved + 1)}>Save {saved + tick}</Button>
	<Button variant="outlined">Cancel</Button>
	<Button variant="text">Delete</Button>
</div>`
	}
};
