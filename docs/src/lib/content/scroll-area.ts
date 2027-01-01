import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as ScrollArea from '$lib/components/ui/scroll-area';
</${'script'}>

<ScrollArea.Root label="Visit notes" class="h-48">
	{#each { length: 20 }, i}
		<p>Note {i + 1}</p>
	{/each}
</ScrollArea.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		floating: {
			title: 'A header and a footer',
			description:
				'`header` and `footer` float over the ends of the area, which runs under them. Its first and last row stand clear, a focused row scrolls into the clear, the scroll bar ends where they do, and a wheel or a drag that starts on them scrolls the list. With nothing to scroll the three stand one after the other.'
		},
		inset: {
			title: 'Under something outside it',
			description:
				"`insetTop` and `insetBottom` tell the area how much of each end something else covers, as a header over two areas. Nothing is measured, so the server's HTML is right with no script."
		},
		horizontal: {
			title: 'Sideways, with a fade',
			description:
				'`orientation="horizontal"` scrolls across, and `fade` washes out the edge that has more.'
		},
		both: {
			title: 'Both ways',
			description:
				'`orientation="both"` draws both bars, and `visibility="always"` keeps them in view.'
		}
	},
	guidelines: [
		'The thumb shows while scrolling and fades at rest. A mouse near the edge brings it back, wider, to be taken; pulled past an end it shrinks against it.',
		'Use it for a part of the screen that holds more than its box: a list in a panel, a column of links, the body of a dialog. Let the page itself scroll as the browser does.',
		'Give it a height, or put it in a flex box that sets one: it scrolls only when something holds it smaller than its content.',
		'Turn `fade` on where the cut would read as the end of the list, as a list with no edge of its own. It fades only an edge that the content goes on past.',
		'Where content passes under a title or a foot, first see whether the kit does it already: `Drawer` and `Dialog` do it by themselves. Anywhere else use `header` and `footer` here, or `insetTop` and `insetBottom`. Place a `ScrollEdge` yourself only over a scroller of your own.',
		'Give `wash` the surface the area stands on: `canvas` for a page, `surface` for a card, `overlay` for a panel.',
		'Use `horizontal` for a row of items, as chips or days, and `both` for a wide table. `fade` does nothing with `both`.',
		'Keep one scrolling region per direction in a view. A region inside a region traps the wheel.'
	],
	keyboard: [
		{ keys: '`Tab`', description: 'Focus the area while its content overflows.' },
		{ keys: 'Arrow keys', description: 'Scroll.' },
		{ keys: '`Page Up` / `Page Down`', description: 'Scroll by a page.' }
	],
	accessibility: [
		"It keeps the browser's own scrolling: the wheel, touch and the keyboard work as they do on the page. The bar is drawn over the content and hidden from assistive technology, which reads the scroller itself.",
		'While its content overflows it takes the focus, so the arrow keys and `Page Up` and `Page Down` scroll it. With nothing to scroll it is no stop for `Tab`.',
		'Give `label` and it becomes a `role="region"` with that name, so a screen reader can find it and say what the focus landed on.',
		'The focus ring is drawn inside its edge, where an outer ring would be cut by its own box.'
	],
	api: [
		{
			part: 'ScrollArea.Scrollbar',
			note: 'The bar and its thumb, for a `ScrollArea.Root` of `@human-kit/ui` that follows another scroller.',
			props: [
				{
					name: 'orientation',
					type: "'vertical' | 'horizontal'",
					default: "'vertical'",
					description: 'The axis it shows.'
				}
			]
		},
		{
			part: 'ScrollArea.Root',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'orientation',
					type: "'vertical' | 'horizontal' | 'both'",
					default: "'vertical'",
					description: 'The direction it scrolls in. The other one is clipped.'
				},
				{
					name: 'header',
					type: 'Snippet',
					description: 'Floats over the top of the area, which runs under it. Not for `horizontal`.'
				},
				{ name: 'footer', type: 'Snippet', description: 'The same at the bottom.' },
				{
					name: 'insetTop',
					type: 'string',
					description:
						'The room that something outside the area takes over its top, as a CSS length.'
				},
				{ name: 'insetBottom', type: 'string', description: 'The same at the bottom.' },
				{
					name: 'wash',
					type: "'canvas' | 'surface' | 'overlay'",
					default: "'canvas'",
					description: 'The surface it stands on: what passes under washes into its colour.'
				},
				{
					name: 'fade',
					type: 'boolean',
					default: 'false',
					description:
						'Thins the content out at an edge it goes on past. Not for `both`, nor with a header, a footer or an inset.'
				},
				{
					name: 'label',
					type: 'string',
					description: 'The name of the region, read when the keyboard reaches it.'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description:
						'The scrolling element, to scroll it from code. Bindable. Other attributes go to it too.'
				},
				{
					name: 'class',
					type: 'string',
					description:
						'Classes for the area: its height and surface, and its padding and layout, which go to the content.'
				},
				{
					name: 'contentClass',
					type: 'string',
					description: 'Classes for the content inside the scroller, past what `class` sends there.'
				},
				{
					name: 'visibility',
					type: "'auto' | 'hover' | 'scroll' | 'always'",
					default: "'scroll'",
					description:
						'When the bar shows: while there is more, under the pointer or while scrolling, only while scrolling, or always.'
				}
			]
		}
	]
};
