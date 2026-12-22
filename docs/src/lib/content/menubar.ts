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
			title: 'Three menus',
			description:
				'Once a menu is open, the pointer or the arrows go from one to the next, and the panels swap without an entrance.'
		}
	},
	guidelines: [
		'Name the bar with `aria-label`.',
		'Pressing a name opens its menu at once: dragged onto a row and released, it chooses it.',
		'On a phone a menu is a sheet from the bottom, with its submenus pushed in place. `presentation` on `Content` forces either form.',
		'Use `Menubar.Content` for the panel of a menu and of a submenu, so the arrows go on to the next menu.',
		'Use it for the commands of an application. The links of a site are a navigation menu.'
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
					type: "'ghost' | 'outline'",
					default: "'ghost'",
					description: 'The names alone, or on a card.'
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
