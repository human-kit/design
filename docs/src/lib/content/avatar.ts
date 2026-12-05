import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Avatar from '$lib/components/ui/avatar';
</${'script'}>

<Avatar.Root name="Ana María Ruiz" />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		groups: {
			title: 'Group',
			description:
				'`Avatar.Group` sets the avatars in a row, 2px apart. Past `max`, the rest are counted at the end: "+2", read out as "2 more". Name the group with `aria-label`.'
		}
	},
	guidelines: [
		'Give the full `name`, not the initials: the avatar takes the initials and the tone from it, and reads the name out whole.',
		'Leave `tone` out. The same name always gets the same tone, so a person keeps one colour across the app. Set it only for a mark that means something of its own.',
		'Use `sm` beside a row’s text, `default` beside a button, and `lg` at the head of a card.',
		'Give `src` when there is a picture. The initials show until it loads, and stay when it fails, so a broken image never shows.',
		'Set `decorative` when the name is written right beside the avatar, so it is not read twice.'
	],
	accessibility: [
		'The picture is an `<img>` with the name as its `alt`. Without a picture, the initials are an image named with the name: a screen reader says "Ana María Ruiz", not "A M".',
		'`decorative` empties the `alt` and hides the avatar from screen readers.',
		'The initials are white on a muted fill, at 4.7:1 or more on every tone in light and 5.6:1 in dark. The +N count is grey on a light grey chip, at 6:1.',
		'Nothing in an avatar takes the focus. To make one open a profile, put it inside a link or a button that has a name.',
		'`Avatar.Group` is a `group` named by your `aria-label`, and its count is named "N more".'
	],
	api: [
		{
			part: 'Avatar.Root',
			note: 'Plus every attribute of a `<span>`.',
			props: [
				{
					name: 'name',
					type: 'string',
					description:
						'Required. Who or what it shows. It gives the initials, the tone and the name read out.'
				},
				{
					name: 'src',
					type: 'string',
					description: 'A picture, in the place of the initials.'
				},
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg'",
					default: "'default'",
					description: 'The side: 20, 24 or 32px.'
				},
				{
					name: 'tone',
					type: "'gray' | 'blue' | 'cyan' | 'teal' | 'green' | 'amber' | 'orange' | 'red' | 'pink' | 'violet'",
					description: 'A tone of its own, in place of the one the name gives.'
				},
				{
					name: 'decorative',
					type: 'boolean',
					default: 'false',
					description: 'Leaves it unnamed, for when the name is written beside it.'
				},
				{
					name: 'onStatusChange',
					type: "(status: 'loading' | 'loaded' | 'error') => void",
					description: 'Called when the picture starts to load, loads or fails.'
				},
				{
					name: 'element',
					type: 'HTMLSpanElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		},
		{
			part: 'Avatar.Group',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'max',
					type: 'number',
					description:
						'How many avatars show. The rest are counted at the end. Without it, all show.'
				},
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg'",
					default: "'default'",
					description: 'The size of the count at the end: give the size of the avatars.'
				},
				{
					name: 'aria-label',
					type: 'string',
					description: 'The name of the group, such as "Care team".'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		}
	]
};
