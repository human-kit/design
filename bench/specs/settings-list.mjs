import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { role: 'switch', name: 'Show prices on the agenda' },
		exact: false,
		result: { state: 'on' }
	},
	hk: {
		imports: [ns('SettingsList', 'settings-list'), ns('Switch', 'switch')],
		markup: `<SettingsList.Root class="w-full max-w-md">
	<SettingsList.Section title="Clinic {tick}">
		<SettingsList.Row label="Name">
			<SettingsList.Value>Clínica Palermo</SettingsList.Value>
		</SettingsList.Row>
		<SettingsList.Row label="Remind by email">
			{#snippet children(control)}<Switch.Root {...control} checked />{/snippet}
		</SettingsList.Row>
		<SettingsList.Row label="Show prices on the agenda" description="Everyone with access sees them.">
			{#snippet children(control)}<Switch.Root {...control} />{/snippet}
		</SettingsList.Row>
	</SettingsList.Section>
</SettingsList.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
