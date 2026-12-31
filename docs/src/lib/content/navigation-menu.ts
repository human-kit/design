import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as NavigationMenu from '$lib/components/ui/navigation-menu';
</${'script'}>

<NavigationMenu.Root aria-label="Main">
	<NavigationMenu.List>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Treatments</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="/fiv" description="In vitro fertilisation">FIV</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Link href="/fees">Fees</NavigationMenu.Link>
		</NavigationMenu.Item>
	</NavigationMenu.List>
</NavigationMenu.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		featured: {
			title: 'Icons, descriptions and a featured link',
			description:
				'A `Link` takes an `icon` and a `description`, and a `featured` one is a card with its own `media`. `active` marks the current page.'
		},
		vertical: {
			title: 'Down a side',
			description:
				'`orientation="vertical"` stacks the names. `outline` and `filled` draw the bar as a box.'
		}
	},
	guidelines: [
		'Use it for the pages of a site. For the commands of an app use a menu bar, and for the sections of a sidebar a nav list.',
		'Keep a panel to links and short descriptions. It closes when the pointer leaves, so it is no place for a form.',
		'A panel is 16rem wide: give its `Content` another width with `class`, or a grid for columns.',
		'Set `active` on the link of the current page.',
		'On a phone the panels are a sheet, drilled into as a list: give a panel of columns one column there, with `sm:grid-cols-*`.',
		'Use `ghost` in a header, and `outline` where the menu stands alone on the page.'
	],
	keyboard: [
		{ keys: '`Tab`', description: 'From a name into its open panel, then to the next name.' },
		{ keys: 'Arrow keys', description: 'Move along the bar.' },
		{ keys: '`ArrowDown`', description: 'Open a panel.' },
		{ keys: '`Escape`', description: 'Close the panel and focus its name.' }
	],
	accessibility: [
		'It is a `<nav>` with a list of links and buttons, not a `menu`: each link stays a link for a screen reader.',
		'`Tab` goes from a name into its open panel, then to the next name. The arrows move along the bar, and `ArrowDown` opens a panel.',
		'`Escape` closes the panel and returns the focus to its name.',
		'The closed panels are in the page, so their links are there for search engines.',
		'Without JavaScript the pointer or the focus on a name shows its panel under it.'
	],
	api: [
		{
			part: 'NavigationMenu.Root',
			note: 'It draws the indicator and the viewport itself. Plus every attribute of a `<nav>`.',
			props: [
				{
					name: 'variant',
					type: "'ghost' | 'outline' | 'filled'",
					default: "'ghost'",
					description: 'The names alone, in a box with an edge, or on a soft grey.'
				},
				{
					name: 'value',
					type: 'string | number | null',
					description: 'The item with the open panel. Bindable.'
				},
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'The axis of the list. Vertical opens the panels at the side.'
				},
				{
					name: 'openOnHover',
					type: 'boolean',
					default: 'true',
					description: 'Opens a panel when the pointer rests on its name. A press always does.'
				},
				{ name: 'delay', type: 'number', default: '100', description: 'Before the first panel.' },
				{
					name: 'closeDelay',
					type: 'number',
					default: '200',
					description: 'Between the pointer leaving and the close.'
				},
				{
					name: 'onChange',
					type: '(value, details) => void',
					description: 'Called before the open panel changes; `details.cancel()` stops it.'
				},
				{
					name: 'presentation',
					type: "'auto' | 'popover' | 'sheet'",
					default: "'auto'",
					description: 'A box under the bar, or on a phone a sheet from the bottom.'
				},
				{
					name: 'menuLabel',
					type: 'string',
					default: "'Menu'",
					description: 'In the sheet, the list of all the names and the way back to it.'
				},
				{
					name: 'viewportClass',
					type: 'string',
					description: 'Classes for the box that holds the panels.'
				}
			]
		},
		{
			part: 'NavigationMenu.Trigger',
			props: [
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg'",
					default: "'default'",
					description: 'The size of the button.'
				},
				{ name: 'disabled', type: 'boolean', default: 'false', description: 'Turns it off.' }
			]
		},
		{
			part: 'NavigationMenu.Link',
			note: 'A name in the bar, or a row in a panel.',
			props: [
				{ name: 'href', type: 'string', description: 'The page it goes to.' },
				{
					name: 'active',
					type: 'boolean',
					default: 'false',
					description: 'Marks the current page.'
				},
				{
					name: 'description',
					type: 'string',
					description: 'A second line, in a panel.'
				},
				{
					name: 'icon',
					type: 'Component',
					description: 'In a panel, an icon on a tile before the name.'
				},
				{
					name: 'featured',
					type: 'boolean',
					default: 'false',
					description: 'In a panel, a card of its own. `media` draws at its top.'
				},
				{ name: 'media', type: 'Snippet', description: 'What a featured card shows.' },
				{
					name: 'closeOnClick',
					type: 'boolean',
					default: 'true',
					description: 'Closes the panel after a press.'
				}
			]
		}
	]
};
