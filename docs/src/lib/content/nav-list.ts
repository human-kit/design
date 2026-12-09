import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as NavList from '$lib/components/ui/nav-list';
	import { page } from '$app/state';
</${'script'}>

<NavList.Root>
	<NavList.Group>
		<NavList.Item href="/inbox" current={page.url.pathname === '/inbox'}>Inbox</NavList.Item>
		<NavList.Item href="/calendar" current={page.url.pathname === '/calendar'}>Calendar</NavList.Item>
	</NavList.Group>
</NavList.Root>`;

export const doc: ComponentDoc = {
	usage,
	guidelines: [
		'Use it for the links of a sidebar: places to go, not actions. An action in the sidebar ("New patient") is a `Button.Root`.',
		'Mark the page being shown with `current`. Only one link at a time, and only for the page itself, not for its parent section.',
		'Give every link an icon or none: a column with icons on some rows reads as broken. In a sidebar that folds, icons are required, since they are all that stays.',
		'Use `count` for what waits there and asks to be seen: unread messages, pending results. Not for totals that only grow.',
		'Name a group with `heading` once there are more than a handful of links. The first group, the main places, usually needs none.'
	],
	accessibility: [
		'The root is a `<nav>` landmark named by `label`, "Main" by default. Give another name to a second navigation on the page.',
		'Each group is a real `<ul>` of `<li>`, named by its heading through `aria-labelledby`, so a screen reader says how many links it holds.',
		'Every item is a native `<a href>`, reached with Tab and opened with Enter. `current` sets `aria-current="page"`.',
		'In a folded sidebar the names leave the eye but stay for a screen reader, and a tooltip gives them to the pointer.',
		'The icons are hidden from assistive technology: the name says it all.'
	],
	api: [
		{
			part: 'NavList.Root',
			note: 'Plus every attribute of a `<nav>`.',
			props: [
				{
					name: 'label',
					type: 'string',
					default: 'labels.mainNavigation',
					description: "The landmark's name: a page can have more than one navigation."
				}
			]
		},
		{
			part: 'NavList.Group',
			note: 'Plus every attribute of a `<div>`, on the wrapper around the list.',
			props: [
				{
					name: 'heading',
					type: 'string',
					description: "The group's heading. Its links are read as a list named by it."
				}
			]
		},
		{
			part: 'NavList.Item',
			note: 'Plus every attribute of a native `<a>`.',
			props: [
				{ name: 'href', type: 'string', description: 'Where it goes. Required.' },
				{
					name: 'current',
					type: 'boolean',
					default: 'false',
					description: 'The page this link leads to is the one shown. Sets `aria-current="page"`.'
				},
				{ name: 'icon', type: 'Component', description: 'The icon before the name.' },
				{
					name: 'count',
					type: 'number',
					description: 'How many wait there: unread, pending. At the far end.'
				}
			]
		}
	]
};
