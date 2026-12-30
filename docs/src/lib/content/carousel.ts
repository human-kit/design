import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Carousel from '$lib/components/ui/carousel';
</${'script'}>

<Carousel.Root aria-label="Photos">
	<Carousel.Viewport>
		{#each photos as photo (photo.id)}
			<Carousel.Item><img src={photo.src} alt={photo.alt} /></Carousel.Item>
		{/each}
	</Carousel.Viewport>
	<Carousel.Previous />
	<Carousel.Next />
	<Carousel.SlideTriggers />
</Carousel.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'Arrows and dots',
			description: 'Each `Carousel.Item` is a slide. Swipe, use the arrows or press a dot.'
		},
		cards: {
			title: 'Several in view',
			description:
				'`--carousel-slides-per-view` sets how many show, so a media query changes it. `edgeFade` washes out the ones leaving.'
		},
		thumbnails: {
			title: 'Thumbnails',
			description:
				'`thumbnails` on `SlideTriggers` draws what you give it for each slide instead of a dot.'
		},
		vertical: {
			title: 'Vertical',
			description: '`orientation="vertical"` moves the slides up and down.'
		},
		fade: {
			title: 'Stacked, on its own',
			description:
				'`stacked` keeps the slides in one place and `Carousel.Autoplay` moves them, with a button to stop it.'
		}
	},
	guidelines: [
		'Use it for pictures or cards that are fine to miss. What everyone has to read should not wait off to a side.',
		'For several per view, set `--carousel-slides-per-view` in `class` with a breakpoint, not the prop: the server then draws the right layout.',
		'Put `Carousel.Autoplay` before the viewport, so a keyboard finds the stop button before what moves.',
		'On a touch device the arrows are left out of view; `touchArrows` keeps them.',
		'Give `count` with `loop` or `stacked`, so the server draws them right.'
	],
	keyboard: [
		{
			keys: '`ArrowRight` / `ArrowLeft`',
			description: 'On the slides, the next or the previous one. Up and down when vertical.'
		},
		{ keys: '`Home` / `End`', description: 'The first or the last slide.' },
		{ keys: '`Tab`', description: 'To the slides, the arrows and the dots.' }
	],
	accessibility: [
		'It is a region named by `aria-label`, and each slide says its place, as "2 of 5".',
		'The viewport is a tab stop: the arrows go to the next and the previous slide, `Home` and `End` to the ends.',
		'An arrow with nowhere to go leaves the eye but stays in the tab order, marked as disabled. With every slide in view the controls are gone.',
		'Autoplay stops on focus and on a touch, and does not start when the user asks for less motion.',
		'Without JavaScript the slides still scroll and snap.'
	],
	api: [
		{
			part: 'Carousel.Root',
			props: [
				{
					name: 'index',
					type: 'number',
					default: '0',
					description: 'The current slide. Bindable.'
				},
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'The axis. A vertical one needs a height on the viewport.'
				},
				{ name: 'loop', type: 'boolean', default: 'false', description: 'No end to reach.' },
				{ name: 'slidesPerView', type: 'number', default: '1', description: 'Slides in view.' },
				{
					name: 'gap',
					type: 'number | string',
					default: "'0.75rem'",
					description: 'Between two slides.'
				},
				{
					name: 'align',
					type: "'start' | 'center' | 'end'",
					default: "'start'",
					description: 'Where the current slide rests.'
				},
				{
					name: 'moveBy',
					type: "'slide' | 'page' | number",
					default: "'slide'",
					description: 'How far one step goes.'
				},
				{ name: 'stacked', type: 'boolean', default: 'false', description: 'One above another.' },
				{
					name: 'edgeFade',
					type: 'boolean',
					default: 'false',
					description: 'Blurs the slides cut off at a side into it; in a vertical one, fades them.'
				},
				{
					name: 'wash',
					type: "'canvas' | 'surface' | 'overlay'",
					default: "'canvas'",
					description: 'The surface the carousel stands on, which the edges wash into.'
				},
				{
					name: 'touchArrows',
					type: 'boolean',
					default: 'false',
					description: 'Keeps the arrows in view on a touch device.'
				},
				{ name: 'count', type: 'number', description: 'The number of slides, for the server.' },
				{
					name: 'onChange',
					type: '(index, details) => void',
					description: 'The current slide changed.'
				}
			]
		},
		{
			part: 'Carousel.SlideTriggers',
			props: [
				{
					name: 'thumbnails',
					type: 'boolean',
					default: 'false',
					description: 'A strip of pictures: give each `Carousel.SlideTrigger` its content.'
				},
				{
					name: 'tabs',
					type: 'boolean',
					default: 'false',
					description: 'Makes them tabs, and the slides their panels.'
				}
			]
		},
		{
			part: 'Carousel.Autoplay',
			note: 'Its presence turns autoplay on.',
			props: [
				{ name: 'interval', type: 'number', default: '5000', description: 'Time per slide, ms.' },
				{ name: 'playing', type: 'boolean', description: 'Bindable.' },
				{
					name: 'pauseOnHover',
					type: 'boolean',
					default: 'true',
					description: 'Holds while the mouse is over it.'
				}
			]
		}
	]
};
