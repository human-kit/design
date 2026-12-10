import type { ComponentDoc } from './types';
import { buttonVariantType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Menu from '$lib/components/ui/menu';

	function edit() {}
	function duplicate() {}
</${'script'}>

<Menu.Root>
	<Menu.Trigger>Actions</Menu.Trigger>
	<Menu.Content>
		<Menu.Item onAction={edit}>Edit</Menu.Item>
		<Menu.Item onAction={duplicate}>Duplicate</Menu.Item>
	</Menu.Content>
</Menu.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		groups: {
			title: 'Groups',
			description:
				'`Menu.Group` with a `Menu.GroupLabel` names the rows under it. Split the groups with a `Menu.Separator`.'
		},
		submenu: {
			title: 'Submenu',
			description:
				'A `Menu.SubmenuRoot` holds a `Menu.SubmenuTrigger` and its own `Menu.Content`, which opens to the side on hover, on a press, or with the right arrow, and closes with the left one. Keep it to one level: a list inside a list inside a list is lost to the pointer.'
		},
		sort: {
			title: 'Pick one',
			description:
				'A `Menu.RadioGroup` holds `Menu.RadioItem` rows of one choice, such as the order of a list. Bind its `value`. Choosing a row checks it and closes the menu, as any row does.'
		},
		'view-options': {
			title: 'Turn things on and off',
			description:
				'A `Menu.CheckboxItem` turns one thing on or off. Bind its `checked`. The menu stays open on a toggle, so several can be set in one go. The check sits in a column of its own on the left, kept on every row: the texts line up whichever rows are on, and a `Menu.GroupLabel` or a plain `Menu.Item` inside the same group starts its text there too. A row outside the group, such as the reset past the separator, keeps its own start.'
		},
		switcher: {
			title: 'A choice among actions',
			description:
				'The check column belongs to the checkable group alone. A switcher whose `Menu.RadioGroup` holds a single row, the current workspace, leaves the actions under it at their own start, past the separator or in another group. To line a plain row up with the checks, put it inside the group.'
		},
		context: {
			title: 'Context menu',
			description:
				'`Menu.ContextTrigger` takes the place of the trigger to open the menu from a surface: a right click, a long press on touch, or Shift F10 from the keyboard. Offer the same actions somewhere visible too.'
		}
	},
	guidelines: [
		'Use a menu for actions on one thing: edit, duplicate, delete. To choose a value that stays shown, use a `Select.Root`.',
		'Keep the action that is used most out of the menu, as its own button beside it. A menu hides what is in it.',
		'Use a `ghost` icon trigger at the end of a row, with an `aria-label` that says whose actions they are: "Appointment actions".',
		'Put the destructive row last, after a `Menu.Separator`, with `intent="danger"`. Leaving, such as signing out, is not danger.',
		'Group rows by what they do, and name a group only when the rows alone do not say it. Keep submenus to one level.',
		'Show a `shortcut` only when the shortcut really works on the page.',
		'Use checkable rows for a setting of the view (the order of a list, the columns shown, the language) that the menu shows back. A value a form submits belongs in a `Select.Root` or a `Checkbox.Root`.'
	],
	accessibility: [
		'The trigger is a `<button>` with `aria-haspopup` and `aria-expanded`. Enter, Space or Down opens the menu on its first row, Up on its last.',
		'The panel is `role="menu"` with `role="menuitem"` rows. The arrows move between rows and wrap around, and a typed letter jumps to a row.',
		'Escape closes the menu and puts the focus back on the trigger. Tab or a click outside closes the whole chain. In a submenu, Left closes that level only.',
		'A `Menu.CheckboxItem` is `role="menuitemcheckbox"` and a `Menu.RadioItem` is `role="menuitemradio"`, both with `aria-checked`. Enter or Space toggles the row like a click. The check is drawn for the eye only; the state is read from `aria-checked`.',
		'A disabled row stays in view and is skipped. Prefer it to hiding the row, so the menu does not change shape.',
		'A context trigger is a tab stop with `aria-keyshortcuts="Shift+F10"`. It cannot claim `aria-haspopup`, so it must never be the only way to an action.'
	],
	api: [
		{
			part: 'Menu.Root',
			note: 'It renders nothing of its own: it holds the open state for the trigger and the panel.',
			props: [
				{ name: 'open', type: 'boolean', description: 'Whether the menu is open. Bindable.' },
				{
					name: 'defaultOpen',
					type: 'boolean',
					default: 'false',
					description: 'Open at the start, when you give no `open`.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean, details: MenuOpenChangeDetails) => void',
					description:
						'Called when it opens or closes. `details.reason` says why, and `details.cancel()` stops the change.'
				},
				{
					name: 'closeOnSelect',
					type: 'boolean',
					default: 'true',
					description: 'Closes the menu when a row is chosen. A row can say otherwise.'
				},
				{
					name: 'loop',
					type: 'boolean',
					default: 'true',
					description: 'The arrows go from the last row to the first, and back.'
				},
				{
					name: 'typeahead',
					type: 'boolean',
					default: 'true',
					description: 'A typed letter moves to the row whose text starts with it.'
				}
			]
		},
		{
			part: 'Menu.Trigger',
			note: 'Plus every attribute of a native `<button>` but `type`.',
			props: [
				{
					name: 'variant',
					type: buttonVariantType,
					default: "'outline'",
					description: 'The look of a button. It stays pressed while its menu is open.'
				},
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg' | 'icon' | 'icon-lg' | 'icon-sm' | 'icon-xs' | 'icon-2xs'",
					default: "'default'",
					description: 'The size of a button. The `icon` sizes make a square for an icon alone.'
				},
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Menu.ContextTrigger',
			note: 'Plus every attribute of a `<div>`. It renders a plain element, not a button, so it can wrap any content.',
			props: [
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: "Turns it off: the browser's own menu shows instead."
				},
				{
					name: 'longPress',
					type: 'boolean',
					default: 'true',
					description: 'Opens the menu from a long press with a finger or a pen.'
				},
				{
					name: 'longPressDelay',
					type: 'number',
					default: '500',
					description: 'How long the press lasts, in ms.'
				},
				{
					name: 'preventTouchCallout',
					type: 'boolean',
					default: 'true',
					description:
						'Stops the iOS text callout and text selection, which the long press needs. Turn it off when the text has to be selectable.'
				},
				{
					name: 'tabindex',
					type: 'number',
					default: '0',
					description: 'Give `-1` inside a table or a tree that moves the focus itself.'
				}
			]
		},
		{
			part: 'Menu.Content',
			note: 'Plus every attribute of a `<div>`, but `role`. It renders in a portal.',
			props: [
				{
					name: 'placement',
					type: 'ExtendedPlacement',
					default: "'bottom-start'",
					description:
						"Where it opens against the trigger: `'bottom-start'`, `'top-end'` and the like. A submenu opens at `'right-start'`."
				},
				{
					name: 'offset',
					type: 'number',
					default: '4',
					description: 'The gap to the trigger, in px. A context menu opens at the pointer, at `0`.'
				},
				{
					name: 'shouldFlip',
					type: 'boolean',
					default: 'true',
					description: 'Opens on the other side when there is no room.'
				},
				{
					name: 'boundaryElement',
					type: 'Element | null',
					description: 'The element whose edges it keeps within.'
				},
				{
					name: 'shouldCloseOnEscape',
					type: 'boolean',
					default: 'true',
					description: 'Escape closes it.'
				},
				{
					name: 'shouldCloseOnInteractOutside',
					type: 'boolean',
					default: 'true',
					description: 'A press outside closes it.'
				}
			]
		},
		{
			part: 'Menu.Item',
			note: 'Plus every attribute of a `<div>`, but `role`.',
			props: [
				{
					name: 'onAction',
					type: '(event?: Event) => void',
					description: 'Called when the row is chosen, by the pointer or the keyboard.'
				},
				{
					name: 'icon',
					type: 'Component',
					description: 'The icon before the label.'
				},
				{
					name: 'shortcut',
					type: 'string',
					description: 'The keys that do the same, at the far end: "Ctrl D".'
				},
				{
					name: 'intent',
					type: "'neutral' | 'danger'",
					default: "'neutral'",
					description: '`danger` for an action that destroys or cannot be undone.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'The row stays in view and cannot be chosen.'
				},
				{
					name: 'closeOnSelect',
					type: 'boolean',
					description: "Replaces the menu's `closeOnSelect` for this row."
				},
				{
					name: 'textValue',
					type: 'string',
					description: 'The text the typeahead matches, when the content is not plain text.'
				},
				{
					name: 'value',
					type: 'string | number',
					description: 'A stable id for the row. One is made up when none is given.'
				},
				{
					name: 'element',
					type: 'HTMLElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Menu.CheckboxItem',
			note: 'A row that turns one thing on or off: `role="menuitemcheckbox"` with `aria-checked`. Plus every attribute of a `<div>`, but `role`.',
			props: [
				{
					name: 'checked',
					type: 'boolean',
					description: 'Whether the row is on. Bindable.'
				},
				{
					name: 'defaultChecked',
					type: 'boolean',
					default: 'false',
					description: 'Whether the row is on at the start, when you give no `checked`.'
				},
				{
					name: 'onCheckedChange',
					type: '(checked: boolean) => void',
					description: 'Called when the row is turned on or off, with its new state.'
				},
				{
					name: 'closeOnSelect',
					type: 'boolean',
					default: 'false',
					description:
						'Closes the menu on a toggle. It stays open by default, so several rows can be set.'
				},
				{
					name: 'icon',
					type: 'Component',
					description: 'The icon before the label, after the check.'
				},
				{
					name: 'shortcut',
					type: 'string',
					description: 'The keys that do the same, at the far end.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'The row stays in view and cannot be toggled.'
				},
				{
					name: 'textValue',
					type: 'string',
					description: 'The text the typeahead matches, when the content is not plain text.'
				},
				{
					name: 'element',
					type: 'HTMLElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Menu.RadioGroup',
			note: 'The rows of one choice: `role="group"`, named by a `Menu.GroupLabel` inside it. Its label and any plain row inside it start past the check column; rows outside it keep their own start. Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'value',
					type: 'string',
					description: 'The value of the row that is on. Bindable.'
				},
				{
					name: 'defaultValue',
					type: 'string',
					description: 'The value of the row that is on at the start, when you give no `value`.'
				},
				{
					name: 'onValueChange',
					type: '(value: string) => void',
					description: 'Called when another row is chosen, with its value.'
				},
				{
					name: 'closeOnSelect',
					type: 'boolean',
					description:
						'Whether choosing a row closes the menu. Taken from `Menu.Root` by default, which closes it.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns every row of the group off.'
				}
			]
		},
		{
			part: 'Menu.RadioItem',
			note: 'One row of a `Menu.RadioGroup`: `role="menuitemradio"` with `aria-checked`. Plus every attribute of a `<div>`, but `role`.',
			props: [
				{
					name: 'value',
					type: 'string',
					description: 'The value the group takes when this row is chosen. Required.'
				},
				{
					name: 'closeOnSelect',
					type: 'boolean',
					description: "Replaces the group's `closeOnSelect` for this row."
				},
				{
					name: 'icon',
					type: 'Component',
					description: 'The icon before the label, after the check.'
				},
				{
					name: 'shortcut',
					type: 'string',
					description: 'The keys that do the same, at the far end.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'The row stays in view and cannot be chosen.'
				},
				{
					name: 'textValue',
					type: 'string',
					description: 'The text the typeahead matches, when the content is not plain text.'
				},
				{
					name: 'element',
					type: 'HTMLElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Menu.Separator',
			note: 'A line from edge to edge of the panel. It takes the attributes of a `<div>`.',
			props: [{ name: 'class', type: 'string', description: 'Classes for the line.' }]
		},
		{
			part: 'Menu.Group',
			note: 'Holds a few rows and the label that names them. When it holds a `Menu.CheckboxItem` or a `Menu.RadioItem`, its label and plain rows start past the check column. It takes the attributes of a `<div>`.',
			props: [{ name: 'children', type: 'Snippet', description: 'The label and the rows.' }]
		},
		{
			part: 'Menu.GroupLabel',
			note: 'The name of the rows under it. Inside a checkable group, or right before a checkable row, it starts where their text does. It takes the attributes of a `<div>`.',
			props: [{ name: 'children', type: 'Snippet', description: 'The name.' }]
		},
		{
			part: 'Menu.SubmenuRoot',
			note: 'Holds a `Menu.SubmenuTrigger` and its own `Menu.Content`, inside a parent `Menu.Content`.',
			props: [
				{ name: 'open', type: 'boolean', description: 'Whether the submenu is open. Bindable.' },
				{
					name: 'defaultOpen',
					type: 'boolean',
					default: 'false',
					description: 'Open at the start, when you give no `open`.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean, details: MenuOpenChangeDetails) => void',
					description: 'Called when it opens or closes.'
				},
				{
					name: 'closeOnSelect',
					type: 'boolean',
					description:
						'Closes the menus when a row is chosen. Taken from the menu above by default.'
				},
				{
					name: 'loop',
					type: 'boolean',
					description: 'The arrows wrap around. Taken from the menu above by default.'
				},
				{
					name: 'typeahead',
					type: 'boolean',
					description: 'A typed letter jumps to a row. Taken from the menu above by default.'
				}
			]
		},
		{
			part: 'Menu.SubmenuTrigger',
			note: 'A row with a chevron. Plus every attribute of a `<div>`, but `role`.',
			props: [
				{ name: 'icon', type: 'Component', description: 'The icon before the label.' },
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'The row stays in view and does not open.'
				},
				{
					name: 'textValue',
					type: 'string',
					description: 'The text the typeahead matches.'
				},
				{
					name: 'value',
					type: 'string | number',
					description: 'A stable id for the row. One is made up when none is given.'
				}
			]
		}
	]
};
