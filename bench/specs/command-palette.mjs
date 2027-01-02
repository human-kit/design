import { rx, sv, svn } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Open the palette' },
		exact: false,
		result: { visible: '[role="dialog"] [role="option"]' }
	},
	hk: {
		imports: [ns('Button', 'button'), ns('CommandPalette', 'command-palette')],
		script: `let open = $state(false);
const items = [
	{ id: 'new', label: 'New appointment', keywords: 'visit book' },
	{ id: 'calendar', label: 'Open the calendar' },
	{ id: 'patients', label: 'Find a patient', keywords: 'search record' },
	{ id: 'lab', label: 'Laboratory cultures' }
];`,
		markup: `<Button.Root variant="outline" onclick={() => (open = true)}>Open the palette {tick}</Button.Root>
<CommandPalette.Root bind:open {items} />`
	},
	'shadcn-svelte': {
		imports: [sv('Command', 'command'), svn('Button', 'button')],
		script: `let open = $state(false);
const items = ['New appointment', 'Open the calendar', 'Find a patient', 'Laboratory cultures'];`,
		markup: `<Button variant="outline" onclick={() => (open = true)}>Open the palette {tick}</Button>
<Command.Dialog bind:open>
	<Command.Input placeholder="Type a command" />
	<Command.List>
		<Command.Empty>No results</Command.Empty>
		<Command.Group>
			{#each items as item (item)}
				<Command.Item value={item}>{item}</Command.Item>
			{/each}
		</Command.Group>
	</Command.List>
</Command.Dialog>`
	},
	'shadcn-react': {
		imports: [rx('Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList', 'command'), rx('Button', 'button')],
		module: `const items = ['New appointment', 'Open the calendar', 'Find a patient', 'Laboratory cultures'];`,
		hooks: `const [open, setOpen] = useState(false);`,
		markup: `<Button variant="outline" onClick={() => setOpen(true)}>Open the palette {tick}</Button>
<CommandDialog open={open} onOpenChange={setOpen}>
	<Command>
		<CommandInput placeholder="Type a command" />
		<CommandList>
			<CommandEmpty>No results</CommandEmpty>
			<CommandGroup>
				{items.map((item) => (
					<CommandItem key={item}>{item}</CommandItem>
				))}
			</CommandGroup>
		</CommandList>
	</Command>
</CommandDialog>`
	},
	mui: { na: 'MUI ships no command palette.' }
};
