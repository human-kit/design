import { ns } from './_hk.mjs';

export default {
	interaction: { type: 'none', reason: 'A picture or initials.' },
	hk: {
		imports: [ns('Avatar', 'avatar')],
		markup: `<div style="display:flex;gap:8px">
	<Avatar.Root name="Ana Ruiz {tick}" />
	<Avatar.Root name="Julián Ortega" />
	<Avatar.Root name="Lucía Fernández" />
	<Avatar.Root name="Clínica Norte" />
</div>`
	},
	'shadcn-svelte': {
		imports: ["import * as Avatar from '#lib/components/ui/avatar/index.js';"],
		markup: `<div style="display:flex;gap:8px">
	<Avatar.Root><Avatar.Fallback>A{tick}</Avatar.Fallback></Avatar.Root>
	<Avatar.Root><Avatar.Fallback>JO</Avatar.Fallback></Avatar.Root>
	<Avatar.Root><Avatar.Fallback>LF</Avatar.Fallback></Avatar.Root>
	<Avatar.Root><Avatar.Fallback>CN</Avatar.Fallback></Avatar.Root>
</div>`
	},
	'shadcn-react': {
		imports: ["import { Avatar, AvatarFallback } from '@/components/ui/avatar';"],
		markup: `<div style={{ display: 'flex', gap: 8 }}>
	<Avatar><AvatarFallback>A{tick}</AvatarFallback></Avatar>
	<Avatar><AvatarFallback>JO</AvatarFallback></Avatar>
	<Avatar><AvatarFallback>LF</AvatarFallback></Avatar>
	<Avatar><AvatarFallback>CN</AvatarFallback></Avatar>
</div>`
	},
	'mui': {
		imports: ["import Avatar from '@mui/material/Avatar';"],
		markup: `<div style={{ display: 'flex', gap: 8 }}>
	<Avatar>A{tick}</Avatar>
	<Avatar>JO</Avatar>
	<Avatar>LF</Avatar>
	<Avatar>CN</Avatar>
</div>`
	}
};
