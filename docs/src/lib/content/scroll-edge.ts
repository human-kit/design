import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as ScrollEdge from '$lib/components/ui/scroll-edge';
</${'script'}>

<!-- Over the page's own scroll, on the edges of the viewport -->
<ScrollEdge.Root position="fixed" class="flex justify-between p-3">
	<!-- title and buttons -->
</ScrollEdge.Root>

<main class="pt-16 pb-20">…</main>

<ScrollEdge.Root position="fixed" side="bottom" class="flex justify-center p-3">
	<!-- tab bar -->
</ScrollEdge.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		inbox: {
			title: 'Floating bars',
			description:
				'`header` and `footer` of `ScrollArea.Root`: the area runs under them, its first and last row stand clear, and the edges come by themselves. The title and the buttons stand on nothing, with no bar behind them.'
		},
		horizontal: {
			title: 'Sideways',
			description:
				'`left` and `right` for a row that scrolls across. With nothing in them they take no room.'
		}
	},
	guidelines: [
		'Something that floats over what scrolls is often done already. `Drawer` and `Dialog` do it by themselves: write the header, the body and the footer. Anywhere else, give `ScrollArea.Root` a `header` or a `footer`. Place an edge yourself only over a scroller of your own.',
		'For something that floats over a scroller from outside it, as a header over several columns, set `--scroll-edge-clear-top` or `--scroll-edge-clear-bottom` on the scroller to the room it takes, and place an empty edge first in it, or `side="bottom"` last. The edges keep the first and last row clear, set `scroll-padding` so that a focused or linked row stands clear, reach a little past what floats, and on glass take the content away behind it. The room is CSS alone, so the server\'s HTML is right with no script. `scroll-padding` and the mask of glass come when the page is live: where an address can name an anchor inside it, mark the scroller `data-scroll-clear`, and that anchor lands clear too.',
		'Use it where controls float over content that passes under them: a title and its buttons, a tab bar, a toolbar. Where a box only has to say that it goes on, use `fade` on `ScrollArea.Root`: it thins the content itself, and costs nothing.',
		'Inside a scrolling box, place a `top` or `left` edge first and a `bottom` or `right` one last. With `position="fixed"` it stands on the edge of the viewport, over the scroll of the page.',
		'Give the padding to the content, not to the scrolling box: a padded box stops a sticky edge short of its sides.',
		'The effect ends where the box of the controls ends, so the padding of the root sets how soft the room around them is. Set `size` to reach further or less, as `size="80%"` or `size="6rem"`.',
		'Lay the controls out on the root, as `class="flex justify-between p-3"`. The root lets the pointer through to the content, and its direct children take it.',
		'Set `wash` to the surface it stands on: `canvas` for a page, `surface` for a card, `overlay` for a panel.',
		'With the squircle corners, the box that directly holds a sticky edge is given round corners, `position: relative` and, unless it has a background of its own, that of `wash`: Chrome loses the fade of a backdrop blur under a squircle clip otherwise. A `Drawer` or a `Dialog` stops clipping instead, and its body cuts its own corners. Give it a background class if it stands on anything else. In a glass panel a bare edge at the top or the bottom fades the content itself, with a mask on what scrolls, so the glass shows through to the end: set its reach there with `--scroll-edge-size` on the scroller instead of `size`.',
		'Over a canvas, a map or anything else that does not scroll, set `show="always"`: there is no scroll to bring the effect in. What clips it needs round corners, `[corner-shape:round]`, if the squircle is on.',
		'In a rounded box, a wrapper between the box and the edge passes the radius on with `rounded-[inherit]`, or the blur shows past the corners.',
		'Keep it a direct part of what scrolls. A box between the two with `overflow`, `opacity`, `filter` or a mask (`fade` included) cuts the edge off from the content.',
		'Use `variant="fade"` for a plain fade with no blur: over text alone, on a long list, or where the page already has blurred surfaces. It takes the same `size` and `wash`.',
		'The blur is drawn on the GPU over the whole area of the edge, on each frame of a scroll: in three passes. Keep the edges short, and use one at a time on each side.',
		'With `position="fixed"` on a phone, set `viewport-fit=cover` on the viewport: the effect runs under the notch and the home bar, and what it holds keeps clear of them.'
	],
	accessibility: [
		'The effect is hidden from assistive technology, and takes neither the pointer nor the focus. What the edge holds keeps its own roles and names.',
		'A row that the keyboard reaches can end under controls that an edge holds. Give the scrolling box `scroll-pt-*` and `scroll-pb-*` as tall as they are, so the row scrolls into the clear. With `--scroll-edge-clear-top` and an empty edge, as with `header` and `footer`, it is done for you.',
		'With reduced transparency, in forced colours, and in a browser with no `backdrop-filter`, there is no blur: the wash alone stays, held further in.'
	],
	api: [
		{
			part: 'ScrollEdge.Root',
			note: 'Plus every attribute of a `<div>`. `--scroll-edge-color` on the class gives the wash a colour of its own.',
			props: [
				{
					name: 'variant',
					type: "'blur' | 'fade'",
					default: "'blur'",
					description:
						'Blurs the content as it washes away, or only washes it into the colour of the surface.'
				},
				{
					name: 'side',
					type: "'top' | 'bottom' | 'left' | 'right'",
					default: "'top'",
					description: 'The edge it stands on. The effect shows while the content goes on past it.'
				},
				{
					name: 'position',
					type: "'sticky' | 'fixed'",
					default: "'sticky'",
					description: 'Sticky inside what scrolls, or fixed to the viewport over the page.'
				},
				{
					name: 'size',
					type: 'string',
					default: "'100%', or a tenth of what scrolls ('1.25rem' to '2.5rem') with no children",
					description:
						'How far the effect reaches from the edge, past the safe area: a CSS length, or a percentage of the box of what it holds. Unset, it ends with that box, padding included. Shorter or longer is taken as given.'
				},
				{
					name: 'blur',
					type: 'number',
					default: '8',
					description:
						'The blur at the edge, in pixels, easing to nothing before the end of the reach. Only with `variant="blur"`.'
				},
				{
					name: 'wash',
					type: "'canvas' | 'surface' | 'overlay'",
					default: "'canvas'",
					description: 'The surface it stands on: the content washes into its colour.'
				},
				{
					name: 'show',
					type: "'scroll' | 'always'",
					default: "'scroll'",
					description:
						"`scroll` shows the effect only while the content goes on past the edge. `always` shows it from the server's HTML on, with no scroll to follow and no script, as over a canvas."
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The root element. Bindable.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes for the root: the layout of what it holds.'
				}
			]
		}
	]
};
