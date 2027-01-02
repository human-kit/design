import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: { type: 'none', reason: 'A static label.' },
	hk: {
		imports: [ns('Badge', 'badge')],
		markup: `<div style="display:flex;gap:8px">
	<Badge.Root tone="green">Approved {tick}</Badge.Root>
	<Badge.Root tone="orange">Pending</Badge.Root>
	<Badge.Root tone="red">Rejected</Badge.Root>
	<Badge.Root tone="gray">Draft</Badge.Root>
</div>`
	},
	'shadcn-svelte': {
		imports: ["import { Badge } from '#lib/components/ui/badge/index.js';"],
		markup: `<div style="display:flex;gap:8px">
	<Badge>Approved {tick}</Badge>
	<Badge variant="secondary">Pending</Badge>
	<Badge variant="destructive">Rejected</Badge>
	<Badge variant="outline">Draft</Badge>
</div>`
	},
	'shadcn-react': {
		imports: ["import { Badge } from '@/components/ui/badge';"],
		markup: `<div style={{ display: 'flex', gap: 8 }}>
	<Badge>Approved {tick}</Badge>
	<Badge variant="secondary">Pending</Badge>
	<Badge variant="destructive">Rejected</Badge>
	<Badge variant="outline">Draft</Badge>
</div>`
	},
	'mui': {
		imports: ["import Chip from '@mui/material/Chip';"],
		markup: `<div style={{ display: 'flex', gap: 8 }}>
	<Chip size="small" color="success" label={\`Approved \${tick}\`} />
	<Chip size="small" color="warning" label="Pending" />
	<Chip size="small" color="error" label="Rejected" />
	<Chip size="small" label="Draft" />
</div>`
	}
};
