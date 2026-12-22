import { components } from './registry';

/** A page of the sidebar. `n` is its place among all of them, the number shown beside it. */
export type NavItem = { href: string; title: string; n: number };
export type NavGroup = { label: string; items: NavItem[] };

/** The sections of the sidebar. A component that no section names lands in "More", at the end. */
const sections: [label: string, names: string[]][] = [
	[
		'Form',
		[
			'button',
			'checkbox',
			'checkbox-group',
			'dropzone',
			'field',
			'input',
			'number-field',
			'pin-input',
			'radio-group',
			'rating',
			'search-field',
			'settings-list',
			'slider',
			'switch',
			'tags-input',
			'textarea',
			'toggle',
			'toggle-group'
		]
	],
	[
		'Pickers',
		[
			'autocomplete',
			'calendar',
			'clock',
			'color-picker',
			'combobox',
			'date-picker',
			'date-range-picker',
			'listbox',
			'select',
			'time-picker',
			'transfer-list'
		]
	],
	[
		'Overlays',
		['command-palette', 'dialog', 'drawer', 'menu', 'menubar', 'popover', 'toast', 'tooltip']
		['command-palette', 'dialog', 'drawer', 'menu', 'popover', 'preview-card', 'toast', 'tooltip']
	],
	['Navigation', ['breadcrumbs', 'link', 'nav-list', 'pagination', 'stepper', 'tabs']],
	['Overlays', ['command-palette', 'dialog', 'drawer', 'menu', 'popover', 'toast', 'tooltip']],
	[
		'Navigation',
		['breadcrumbs', 'link', 'nav-list', 'navigation-menu', 'pagination', 'stepper', 'tabs']
	],
	[
		'Layout',
		[
			'accordion',
			'collapsible',
			'morph',
			'overflow-row',
			'resizable',
			'scroll-area',
			'separator',
			'toolbar'
		]
	],
	[
		'Data display',
		[
			'avatar',
			'badge',
			'carousel',
			'description-list',
			'kanban',
			'gantt',
			'kbd',
			'scheduler',
			'message-list',
			'sortable',
			'table',
			'timeline',
			'tree'
		]
	],
	['Feedback', ['alert', 'empty-state', 'meter', 'progress', 'spinner']]
];

const byName = new Map(components.map((entry) => [entry.name, entry]));
const link = (name: string): NavItem | undefined => {
	const entry = byName.get(name);
	return entry && { href: `/docs/components/${name}`, title: entry.title, n: 0 };
};

// Pages kept off the sidebar: they still build and answer at their address.
const unlisted = new Set(['sidebar']);

const named = new Set(sections.flatMap(([, names]) => names));
const rest = components
	.filter((entry) => !named.has(entry.name) && !unlisted.has(entry.name))
	.map((entry) => entry.name);

export const nav: NavGroup[] = [
	{
		label: 'Get started',
		items: [
			{ href: '/docs/installation', title: 'Installation', n: 0 },
			{ href: '/docs/theming', title: 'Theming', n: 0 },
			{ href: '/docs/touch', title: 'Touch', n: 0 },
			{ href: '/docs/labels', title: 'Labels', n: 0 }
		]
	},
	...[...sections, ['More', rest] as [string, string[]]]
		.map(([label, names]) => ({
			label,
			items: names.map(link).filter((item): item is NavItem => item !== undefined)
		}))
		.filter((group) => group.items.length > 0)
];

// The pages are counted in the order the sidebar lists them, across its sections.
let count = 0;
for (const group of nav) for (const item of group.items) item.n = ++count;

/** A number of the docs, as the sidebar and the outline print it: 3 is "03". */
export const pad = (n: number) => String(n).padStart(2, '0');

/** The page at a path and the section that lists it, or nothing for a page off the sidebar. */
export function placeOf(path: string): { item: NavItem; group: NavGroup } | undefined {
	const href = path.replace(/\/$/, '');
	for (const group of nav) {
		const item = group.items.find((entry) => entry.href === href);
		if (item) return { item, group };
	}
}
