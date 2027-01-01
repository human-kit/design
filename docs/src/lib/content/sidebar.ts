import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Sidebar from '$lib/components/ui/sidebar';
	import Inbox from '@lucide/svelte/icons/inbox';

	let collapsed = $state(false);
</${'script'}>

<Sidebar.Root bind:collapsed>
	{#snippet brand()}Clínica Norte{/snippet}
	<Sidebar.Nav>
		<Sidebar.Group>
			<Sidebar.Item href="/inbox" icon={Inbox}>Inbox</Sidebar.Item>
		</Sidebar.Group>
	</Sidebar.Nav>
</Sidebar.Root>`;

export const doc: ComponentDoc = {
	usage,
	guidelines: [
		'Use it once per app, at the start of every screen, for the places the user goes between. Put the actions of a screen on the screen, not here.',
		'Fill it with `Sidebar.Nav`, `Sidebar.Group` and `Sidebar.Item`: the links keep their names for a screen reader when the sidebar folds to icons.',
		'Give `current` to the link of the page shown. Give `count` for what waits there, such as unread messages.',
		'Outside a sidebar the same parts draw a plain list of links, as the sections of a settings page.',
		'Give every link an icon. Folded, the icon is all that is left of it.',
		'Put the product or the clinic in `brand`, and the account and the settings in `footer`, away from the places of the app.',
		'Keep `collapsed` with `bind:collapsed`, and save it, so the sidebar opens the way the user left it.'
	],
	accessibility: [
		'It renders an `<aside>`. Give it an `aria-label`, as "Main", when the page has more than one.',
		'The fold button is the first tab stop. Its name says what it does, "Collapse the sidebar" or "Expand the sidebar", and it carries `aria-expanded` and `aria-controls` for the links.',
		'Folded, the brand hides, but the links stay in the tab order with their names, and a tooltip names each to the eye.',
		'`Sidebar.Nav` is a `<nav>`, named "Main" unless it takes a `label`; a `Sidebar.Group` with a `heading` is a list named by it. The current link carries `aria-current="page"`.',
		'The width moves with no animation when the user asks the system for reduced motion.',
		'For the language of the page, set `collapseSidebar` and `expandSidebar` with `provideLabels`, or give `collapseLabel` and `expandLabel`.'
	],
	api: [
		{
			part: 'Sidebar.Root',
			note: 'Plus every attribute of an `<aside>`. The parts inside read whether it is folded with `getSidebarContext()`.',
			props: [
				{
					name: 'collapsed',
					type: 'boolean',
					default: 'false',
					description: 'Folded to a rail of icons. Bindable.'
				},
				{
					name: 'brand',
					type: 'Snippet',
					description: 'The product or the clinic, at the head. Hidden while folded.'
				},
				{
					name: 'footer',
					type: 'Snippet',
					description: 'The account, at the foot, over a rule.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The links, in a column that scrolls.'
				},
				{
					name: 'onCollapsedChange',
					type: '(collapsed: boolean) => void',
					description: 'Called when the fold button folds or unfolds it.'
				},
				{
					name: 'collapseLabel',
					type: 'string',
					default: 'labels.collapseSidebar',
					description: 'The name of the fold button while open.'
				},
				{
					name: 'expandLabel',
					type: 'string',
					default: 'labels.expandSidebar',
					description: 'The name of the fold button while folded.'
				}
			]
		},
		{
			part: 'Sidebar.Nav',
			note: 'Plus every attribute of a `<nav>`.',
			props: [
				{
					name: 'label',
					type: 'string',
					default: 'labels.mainNavigation',
					description: 'The name of the navigation landmark.'
				}
			]
		},
		{
			part: 'Sidebar.Group',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'heading',
					type: 'string',
					description: 'The quiet title over the group, and the name of its list.'
				}
			]
		},
		{
			part: 'Sidebar.Item',
			note: 'Plus every attribute of an `<a>`.',
			props: [
				{ name: 'href', type: 'string', description: 'Where it goes. Required.' },
				{
					name: 'current',
					type: 'boolean',
					default: 'false',
					description: 'The page it leads to is the one shown.'
				},
				{ name: 'icon', type: 'Component', description: 'Before the name.' },
				{
					name: 'count',
					type: 'number',
					description: 'How many wait there, at the end of the row.'
				}
			]
		}
	]
};
