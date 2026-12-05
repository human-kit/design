import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Breadcrumbs from '$lib/components/ui/breadcrumbs';
</${'script'}>

<Breadcrumbs.Root>
	<Breadcrumbs.List>
		<Breadcrumbs.Item>
			<Breadcrumbs.Link href="/patients">Patients</Breadcrumbs.Link>
			<Breadcrumbs.Separator />
		</Breadcrumbs.Item>
		<Breadcrumbs.Item>
			<Breadcrumbs.Link current>Ana María Ruiz</Breadcrumbs.Link>
		</Breadcrumbs.Item>
	</Breadcrumbs.List>
</Breadcrumbs.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		folded: {
			title: 'Folded trail',
			description:
				'Past `maxItems`, the middle of the trail folds into a "…" button: the first page and the last `maxItems - 1` stay. Put a `Breadcrumbs.Ellipsis` after the first item; a press unfolds the trail.'
		}
	},
	guidelines: [
		'Use breadcrumbs on a page two levels or more down a hierarchy, above its title, to show where it sits and to go back up.',
		'End the trail with the page the user is on, marked `current` and without an `href`.',
		'Put a `Breadcrumbs.Separator` after the link of every item but the last.',
		'Set `maxItems` when a trail can grow long, so it stays on one line. Fold it to three or four.',
		'Breadcrumbs show where a page is, not the steps that led to it. For a flow in steps, use a stepper.'
	],
	accessibility: [
		'The root is a `<nav>` landmark named "Breadcrumb". Give an `aria-label` of your own when the page has two trails.',
		'The list is an `<ol>`, so a screen reader says how many pages it holds and where each one is.',
		'The `current` link carries `aria-current="page"`. Without an `href`, or with `disabled`, a link is plain text and leaves the tab order.',
		'The separators are hidden from screen readers: the list already parts the pages.',
		'The "…" is a button named "Show N more pages". After it is pressed, the focus lands on the first page that comes into view.'
	],
	api: [
		{
			part: 'Breadcrumbs.Root',
			note: 'Plus every attribute of a `<nav>`. It draws nothing of its own.',
			props: [
				{
					name: 'maxItems',
					type: 'number',
					description:
						'How many items the trail shows before its middle folds. Without it, the trail never folds.'
				},
				{
					name: 'expanded',
					type: 'boolean',
					default: 'false',
					description: 'Whether the user unfolded the trail. Bindable, to fold it again.'
				},
				{
					name: 'onExpandedChange',
					type: '(expanded: boolean) => void',
					description: 'Called when the trail unfolds or folds.'
				},
				{
					name: 'aria-label',
					type: 'string',
					default: "'Breadcrumb'",
					description: 'The name of the landmark, in the locale of the page.'
				},
				{
					name: 'element',
					type: 'HTMLElement | null',
					description: 'The rendered `<nav>`. Bindable.'
				}
			]
		},
		{
			part: 'Breadcrumbs.List',
			note: 'Plus every attribute of an `<ol>`.',
			props: [
				{
					name: 'element',
					type: 'HTMLOListElement | null',
					description: 'The rendered `<ol>`. Bindable.'
				}
			]
		},
		{
			part: 'Breadcrumbs.Item',
			note: 'Plus every attribute of an `<li>`. It holds a link and, after it, a separator.',
			props: [
				{
					name: 'element',
					type: 'HTMLLIElement | null',
					description: 'The rendered `<li>`. Bindable.'
				}
			]
		},
		{
			part: 'Breadcrumbs.Link',
			note: 'Plus every attribute of an `<a>`.',
			props: [
				{
					name: 'href',
					type: 'string',
					description: 'The address of the page. Without it, the link is plain text.'
				},
				{
					name: 'current',
					type: 'boolean',
					default: 'false',
					description: 'Marks the page the user is on: full ink, and `aria-current="page"`.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Keeps the text and drops the `href` and the tab stop.'
				},
				{
					name: 'element',
					type: 'HTMLAnchorElement | HTMLSpanElement | null',
					description: 'The rendered `<a>`, or `<span>` without an `href`. Bindable.'
				}
			]
		},
		{
			part: 'Breadcrumbs.Separator',
			note: 'Plus every attribute of a `<span>`.',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					description:
						'Your own sign in place of the chevron. The chevron turns round on a right-to-left page.'
				}
			]
		},
		{
			part: 'Breadcrumbs.Ellipsis',
			note: 'Plus every attribute of a `<button>`. It shows only while the trail is folded.',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					description: 'Your own content in place of the three dots.'
				},
				{
					name: 'separator',
					type: 'Snippet',
					description: 'The sign after the button. Without it, a `Breadcrumbs.Separator`.'
				},
				{
					name: 'aria-label',
					type: 'string',
					default: "'Show N more pages'",
					description: 'The name of the button.'
				},
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered button, while the trail is folded. Bindable.'
				}
			]
		}
	]
};
