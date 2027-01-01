/**
 * The sheet of `/lab/surfaces`: its groups, in order, and the components of each. A group is one
 * file beside this one, so that several people can work on the sheet at once.
 */
export const groups = [
	{
		id: 'actions',
		title: 'Actions',
		pieces: ['button', 'toggle', 'toggle-group', 'toolbar', 'overflow-row', 'morph', 'kbd']
	},
	{
		id: 'fields',
		title: 'Fields',
		pieces: [
			'input',
			'textarea',
			'number-field',
			'search-field',
			'pin-input',
			'tags-input',
			'mention',
			'composer',
			'field',
			'dropzone'
		]
	},
	{
		id: 'pickers',
		title: 'Pickers',
		pieces: [
			'ways-to-open',
			'select',
			'combobox',
			'autocomplete',
			'date-picker',
			'date-range-picker',
			'time-picker',
			'calendar',
			'clock',
			'color-picker',
			'transfer-list',
			'command-palette'
		]
	},
	{
		id: 'choices',
		title: 'Choices',
		pieces: ['checkbox', 'checkbox-group', 'radio-group', 'switch', 'slider', 'rating']
	},
	{
		id: 'navigation',
		title: 'Navigation',
		pieces: [
			'tabs',
			'breadcrumbs',
			'pagination',
			'stepper',
			'sidebar',
			'navigation-menu',
			'menubar',
			'link'
		]
	},
	{
		id: 'lists',
		title: 'Lists and data',
		pieces: [
			'table',
			'tree',
			'listbox',
			'description-list',
			'settings-list',
			'kanban',
			'sortable',
			'timeline',
			'message-list',
			'badge',
			'avatar',
			'meter',
			'progress',
			'carousel',
			'scroll-area',
			'scroll-edge',
			'resizable',
			'separator',
			'accordion',
			'collapsible'
		]
	},
	{
		id: 'panels',
		title: 'Panels and messages',
		pieces: [
			'dialog',
			'drawer',
			'popover',
			'preview-card',
			'tooltip',
			'menu',
			'toast',
			'alert',
			'empty-state',
			'reasoning',
			'spinner',
			'shimmer'
		]
	}
] as const;

/** A component's name as its docs write it: `date-picker` is `Date picker`. */
export const titleOf = (id: string) =>
	id.charAt(0).toUpperCase() + id.slice(1).replaceAll('-', ' ');
