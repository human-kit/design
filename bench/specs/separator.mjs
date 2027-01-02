import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: { type: 'none', reason: 'A line; the draggable splitter is measured through Resizable.' },
	hk: {
		imports: [ns('Separator', 'separator')],
		markup: `<div style="width:256px">
	<p>Patient record {tick}</p>
	<Separator.Root />
	<p>Notes and results</p>
</div>`
	},
	'shadcn-svelte': {
		imports: ["import { Separator } from '#lib/components/ui/separator/index.js';"],
		markup: `<div style="width:256px">
	<p>Patient record {tick}</p>
	<Separator class="my-3" />
	<p>Notes and results</p>
</div>`
	},
	'shadcn-react': {
		imports: ["import { Separator } from '@/components/ui/separator';"],
		markup: `<div style={{ width: 256 }}>
	<p>Patient record {tick}</p>
	<Separator className="my-3" />
	<p>Notes and results</p>
</div>`
	},
	'mui': {
		imports: ["import Divider from '@mui/material/Divider';"],
		markup: `<div style={{ width: 256 }}>
	<p>Patient record {tick}</p>
	<Divider sx={{ my: 1.5 }} />
	<p>Notes and results</p>
</div>`
	}
};
