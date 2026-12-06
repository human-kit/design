import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Alert from '$lib/components/ui/alert';
	import * as Morph from '$lib/components/ui/morph';

	let variant = $state<'outline' | 'tint' | 'bar'>('outline');
</${'script'}>

<Morph.Root watch={variant}>
	<Alert.Root {variant} tone="warning" title="Consent form missing">
		The patient has not signed the consent for the frozen transfer.
	</Alert.Root>
</Morph.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		button: {
			title: 'A button through its states',
			description:
				'Wrap a button whose label, icon, pending spinner or variant changes in place. The width, padding, surface and icon ease together instead of snapping.'
		},
		layout: {
			title: 'Turning a layout',
			description:
				'A list or a form that switches between rows and columns keeps the same elements and slides each one to its new place while borders fade in or out.'
		}
	},
	guidelines: [
		'Use it around a part whose look, size, layout or children change in response to state: a status card switching tones, a button moving from idle to saving to saved, a row turning into a column.',
		'Pass every piece of reactive state that alters the markup inside to `watch`, either as a single value or as an array (`watch={[variant, tone]}`).',
		'Keep its scope tight around the part that changes. Wrapping a whole page measures every element on screen on every change.',
		'Leave it off controls that already animate on their own (a switch, an accordion panel, a sliding tab indicator): Morph detects and yields to CSS transitions, so you only need it where state otherwise snaps.',
		'For custom triggers or manual control, import `snapshot` and `play` from the same module: call `snapshot(el)` before the DOM updates and `play(el, before)` right after.'
	],
	accessibility: [
		'Respects `prefers-reduced-motion: reduce`: when reduced motion is enabled, `play` returns immediately and nothing animates.',
		'The wrapper renders with `display: contents`, so it introduces no landmark, focus stop or extra layout box.',
		'Temporary exit clones are marked `aria-hidden="true"` and removed as soon as the transition finishes, so screen readers only read the current DOM.'
	],
	api: [
		{
			part: 'Morph.Root',
			note: 'Plus every attribute of a `<div>`, on the `display: contents` wrapper. The module also exports `snapshot(container)` and `play(container, before, options)` for imperative use.',
			props: [
				{
					name: 'watch',
					type: 'unknown',
					description:
						'Reactive value (or array / plain object of values) whose changes trigger a morph.'
				},
				{
					name: 'duration',
					type: 'number',
					default: '200',
					description: 'Duration of the transition, in milliseconds.'
				},
				{
					name: 'easing',
					type: 'string',
					default: "'cubic-bezier(0.23, 1, 0.32, 1)'",
					description: 'CSS easing function passed to the Web Animations API.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Disables morphing while keeping the wrapper and its children mounted.'
				},
				{
					name: 'element',
					type: 'HTMLDivElement | null',
					description: 'The wrapper element. Bindable.'
				},
				{
					name: 'class',
					type: 'string',
					description: 'Classes merged onto the wrapper (`contents` by default).'
				}
			]
		}
	]
};
