import { rx, sv } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { role: 'menuitem', name: 'Record' },
		exact: false,
		result: { visible: '[role="menu"]' }
	},
	hk: {
		imports: [ns('Menubar', 'menubar')],
		markup: `<Menubar.Root aria-label="Medical record {tick}">
	<Menubar.Menu value="record">
		<Menubar.Trigger>Record</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item shortcut="Ctrl N">New note</Menubar.Item>
			<Menubar.Item shortcut="Ctrl P">Print</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
	<Menubar.Menu value="patient">
		<Menubar.Trigger>Patient</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item>Open the chart</Menubar.Item>
			<Menubar.Item>Send a message</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
	<Menubar.Menu value="help">
		<Menubar.Trigger>Help</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item>Keyboard shortcuts</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
</Menubar.Root>`
	},
	'shadcn-svelte': {
		imports: [sv('Menubar', 'menubar')],
		markup: `<Menubar.Root aria-label="Medical record {tick}">
	<Menubar.Menu>
		<Menubar.Trigger>Record</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item>New note <Menubar.Shortcut>Ctrl N</Menubar.Shortcut></Menubar.Item>
			<Menubar.Item>Print <Menubar.Shortcut>Ctrl P</Menubar.Shortcut></Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
	<Menubar.Menu>
		<Menubar.Trigger>Patient</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item>Open the chart</Menubar.Item>
			<Menubar.Item>Send a message</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
	<Menubar.Menu>
		<Menubar.Trigger>Help</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item>Keyboard shortcuts</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
</Menubar.Root>`
	},
	'shadcn-react': {
		imports: [rx('Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarShortcut, MenubarTrigger', 'menubar')],
		markup: `<Menubar aria-label={\`Medical record \${tick}\`}>
	<MenubarMenu>
		<MenubarTrigger>Record</MenubarTrigger>
		<MenubarContent>
			<MenubarItem>New note <MenubarShortcut>Ctrl N</MenubarShortcut></MenubarItem>
			<MenubarItem>Print <MenubarShortcut>Ctrl P</MenubarShortcut></MenubarItem>
		</MenubarContent>
	</MenubarMenu>
	<MenubarMenu>
		<MenubarTrigger>Patient</MenubarTrigger>
		<MenubarContent>
			<MenubarItem>Open the chart</MenubarItem>
			<MenubarItem>Send a message</MenubarItem>
		</MenubarContent>
	</MenubarMenu>
	<MenubarMenu>
		<MenubarTrigger>Help</MenubarTrigger>
		<MenubarContent>
			<MenubarItem>Keyboard shortcuts</MenubarItem>
		</MenubarContent>
	</MenubarMenu>
</Menubar>`
	},
	mui: { na: 'MUI ships no menubar component.' }
};
