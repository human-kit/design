import type { ComponentDoc } from './types';
import { controlSizeType } from '$lib/field-docs';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Toggle from '$lib/components/ui/toggle';
	import Bold from '@lucide/svelte/icons/bold';

	let bold = $state(false);
</${'script'}>

<Toggle.Root size="icon" aria-label="Bold" bind:selected={bold}><Bold /></Toggle.Root>`;

export const doc: ComponentDoc = {
	usage,
	guidelines: [
		'Use a toggle for a state that stays on until pressed again: bold in an editor, a filter left on. For an action that runs once, use a `Button.Root`.',
		'For a setting that takes effect at once, as in a settings page, a `Switch.Root` reads better. A toggle belongs in a toolbar.',
		'Use `ghost` in a toolbar of icons, `outline` beside the buttons of a form, where it needs the same box.',
		'Keep the label the same in and out: "Bold", not "Make bold" then "Remove bold". The pressed look says the state.',
		'Several toggles that work as one control, such as text styles, go in a `ToggleGroup.Root`.'
	],
	accessibility: [
		'It renders a native `<button type="button">` with `aria-pressed`, so a screen reader says whether it is on.',
		'`Enter` and `Space` press it. The focus ring shows for the keyboard only.',
		'A toggle with an icon and no text needs an `aria-label`. Keep it the same in both states: `aria-pressed` already says which.',
		'`disabled` turns it off and takes it out of the tab order.'
	],
	api: [
		{
			part: 'Toggle.Root',
			note: 'Plus every attribute of a native `<button>`, but `type` and `aria-pressed`, which the toggle sets.',
			props: [
				{
					name: 'variant',
					type: "'ghost' | 'outline'",
					default: "'ghost'",
					description:
						'No box until the pointer is on it, or the raised box of an outline button, which lies flat and grey while on.'
				},
				{
					name: 'size',
					type: controlSizeType,
					default: "'default'",
					description: 'The height. The `icon` sizes make a square for an icon alone.'
				},
				{
					name: 'selected',
					type: 'boolean',
					description: 'Whether it is pressed in. Bindable.'
				},
				{
					name: 'defaultSelected',
					type: 'boolean',
					default: 'false',
					description: 'Whether it starts pressed in, when you give no `selected`.'
				},
				{
					name: 'onChange',
					type: '(selected: boolean) => void',
					description: 'Called when a press turns it on or off.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the toggle off and takes it out of the tab order.'
				},
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered element. Bindable.'
				}
			]
		}
	]
};
