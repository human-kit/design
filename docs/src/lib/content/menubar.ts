import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Menubar from '$lib/components/ui/menubar';
</${'script'}>

<Menubar.Root aria-label="Editor">
	<Menubar.Menu value="file">
		<Menubar.Trigger>File</Menubar.Trigger>
		<Menubar.Content>
			<Menubar.Item>New file</Menubar.Item>
		</Menubar.Content>
	</Menubar.Menu>
</Menubar.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'A bar of menus',
			description:
				'Each `Menubar.Menu` has a `value`, a trigger and its content. With one open, the pointer or the arrows open the next.'
		},
		submenu: {
			title: 'Submenu, icons and shortcuts',
			description:
				'The rows are the rows of Menu: `icon`, `shortcut`, `intent` and `SubmenuRoot`. On a phone the submenu is pushed over the sheet.'
		},
		checkable: {
			title: 'Checkboxes and radios',
			description: '`CheckboxItem` turns something on and off, `RadioGroup` picks one.'
		},
		vertical: {
			title: 'Down a side',
			description:
				'`orientation="vertical"` stacks the names and opens the menus beside them. `outline` and `filled` draw the bar as a box.'
		}
	},
	guidelines: [
		'Name the bar with `aria-label`.',
		'Pressing a name opens its menu at once: dragged onto a row and released, it chooses it.',
		'On a phone a menu is a sheet from the bottom, with its submenus pushed in place. `presentation` on `Content` forces either form.',
		'Use `Menubar.Content` for the panel of a menu and of a submenu, so the arrows go on to the next menu.',
		'Use it for the commands of an application. The links of a site are a navigation menu.'
	],
	keyboard: [
		{ keys: '`Tab`', description: 'Into and out of the bar, which is one stop.' },
		{ keys: '`ArrowLeft` / `ArrowRight`', description: 'Move along the bar.' },
		{ keys: '`Enter`, `Space`, `ArrowDown`', description: 'Open a menu on its first item.' },
		{ keys: '`ArrowUp`', description: 'Open a menu on its last item.' },
		{ keys: '`Escape`', description: 'Close the menu and go back to its name.' }
	],
	accessibility: [
		'The bar is one stop for `Tab`. The arrows move along it, and open the next menu while one is open.',
		'`Enter`, `Space` and `ArrowDown` open a menu on its first item, `ArrowUp` on its last.'
	],
	api: [
		{
			part: 'Menubar.Root',
			note: 'Plus the other props of `Menubar.Root` of `@human-kit/ui`.',
			props: [
				{ name: 'value', type: 'string | null', description: 'The open menu. Bindable.' },
				{
					name: 'variant',
					type: "'ghost' | 'outline' | 'filled'",
					default: "'ghost'",
					description: 'The names alone, in a box with an edge, or on a soft grey.'
				},
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'A vertical bar opens its menus at the side.'
				}
			]
		},
		{
			part: 'Menubar.Trigger',
			props: [
				{
					name: 'size',
					type: 'ButtonSize',
					default: "'default'",
					description: 'As a ghost button.'
				}
			]
		},
		{
			part: 'Menubar.Menu, Content and the rows',
			note: 'The same rows as `Menu`.',
			props: []
		}
	]
};
