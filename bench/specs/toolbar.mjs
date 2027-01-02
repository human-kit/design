import { icon, ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Italic' },
		result: { state: 'on' }
	},
	hk: {
		imports: [ns('Button', 'button'), ns('Toolbar', 'toolbar'), ns('ToggleGroup', 'toggle-group'), icon('Bold', 'bold'), icon('Italic', 'italic'), icon('Printer', 'printer')],
		markup: `<Toolbar.Root variant="outline" aria-label="Report {tick}">
	<ToggleGroup.Root selectionMode="multiple" size="icon" aria-label="Text style">
		<ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
		<ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
	</ToggleGroup.Root>
	<Toolbar.Separator />
	<Button.Root variant="ghost" size="icon" aria-label="Print"><Printer /></Button.Root>
</Toolbar.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no toolbar.' },
	'shadcn-react': { na: 'shadcn ships no toolbar.' },
	mui: { na: 'MUI Toolbar is a layout row without the toolbar role or arrow-key focus.' }
};
