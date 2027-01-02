import { rx, lucide, svn, svIcon, m, def } from './_compare.mjs';
import { icon, ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Bold' },
		result: { state: 'on' }
	},
	hk: {
		imports: [ns('Toggle', 'toggle'), icon('Bold', 'bold'), icon('Star', 'star')],
		markup: `<div class="flex items-center gap-2">
	<Toggle.Root size="icon" aria-label="Bold"><Bold /></Toggle.Root>
	<Toggle.Root variant="outline" defaultSelected><Star />Favourite {tick}</Toggle.Root>
</div>`
	},
	'shadcn-svelte': {
		imports: [svn('Toggle', 'toggle'), svIcon('Bold', 'bold'), svIcon('Star', 'star')],
		markup: `<div class="flex items-center gap-2">
	<Toggle aria-label="Bold"><Bold /></Toggle>
	<Toggle variant="outline" pressed><Star />Favourite {tick}</Toggle>
</div>`
	},
	'shadcn-react': {
		imports: [rx('Toggle', 'toggle'), lucide('Bold, Star')],
		markup: `<div className="flex items-center gap-2">
	<Toggle aria-label="Bold"><Bold /></Toggle>
	<Toggle variant="outline" defaultPressed><Star />Favourite {tick}</Toggle>
</div>`
	},
	mui: {
		imports: [m('ToggleButton'), def('FormatBoldIcon', '@mui/icons-material/FormatBold'), def('StarIcon', '@mui/icons-material/Star')],
		hooks: `const [bold, setBold] = useState(false);
const [favourite, setFavourite] = useState(true);`,
		markup: `<div style={{ display: 'flex', gap: 8 }}>
	<ToggleButton value="bold" aria-label="Bold" selected={bold} onChange={() => setBold(!bold)}><FormatBoldIcon /></ToggleButton>
	<ToggleButton value="favourite" selected={favourite} onChange={() => setFavourite(!favourite)}><StarIcon />Favourite {tick}</ToggleButton>
</div>`
	}
};
