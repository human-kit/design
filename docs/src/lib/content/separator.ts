import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Separator from '$lib/components/ui/separator';
</${'script'}>

<Separator.Root />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		splitter: {
			title: 'Splitter',
			description:
				'Give it a `value` with `bind:value`, and size the pane before it from that value: the line becomes a grip the pointer drags and the keyboard moves, between `min` and `max`. Name it, and point `aria-controls` at the pane.'
		}
	},
	guidelines: [
		'Use a horizontal separator between two groups stacked one over the other, and a vertical one between items side by side, as in a toolbar.',
		'Reach for space first. A line earns its place where space alone does not say that the groups are apart.',
		'Mark it `decorative` when the content already breaks there, as between two sections with headings.',
		'A vertical separator takes the height of its row: give the row a height, as `h-5`, or it has none.',
		'Use `value` for a pane the user sizes, as a list beside its detail. For a layout of several panes, use Resizable.'
	],
	accessibility: [
		'It is a `role="separator"`, read as a break between two groups. A vertical one says so with `aria-orientation="vertical"`.',
		'`decorative` makes it `role="none"`, which a screen reader skips.',
		'A plain separator is not focusable. A splitter is a tab stop with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, and needs a name, as `aria-label="Resize list"`.',
		'On a splitter, the arrows of its axis move it by `step`, or by `largeStep` with `Shift`. `Home` and `End` send it to the ends, and `Enter` folds the pane and unfolds it.',
		'The horizontal arrows flip on a right-to-left page.'
	],
	api: [
		{
			part: 'Separator.Root',
			note: 'Plus every attribute of a `<div>`, but the role and the ARIA values it sets.',
			props: [
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description: 'Across its parent, or as tall as its row.'
				},
				{
					name: 'decorative',
					type: 'boolean',
					default: 'false',
					description:
						'A line to see only, which a screen reader skips. A separator with a `value` keeps its role.'
				},
				{
					name: 'value',
					type: 'number',
					description:
						'Makes it a splitter: the size of the pane before it, between `min` and `max`. Bindable.'
				},
				{
					name: 'min',
					type: 'number',
					default: '0',
					description: 'The value with the pane folded.'
				},
				{
					name: 'max',
					type: 'number',
					default: '100',
					description: 'The value with the pane at its largest.'
				},
				{
					name: 'step',
					type: 'number',
					default: '1',
					description: 'The move of one arrow key.'
				},
				{
					name: 'largeStep',
					type: 'number',
					default: '10',
					description: 'The move of one arrow key with `Shift`.'
				},
				{
					name: 'onValueChange',
					type: '(value: number) => void',
					description: 'Called with the value after each move.'
				},
				{
					name: 'aria-controls',
					type: 'string',
					description: 'The id of the pane the splitter sizes.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Holds the splitter still. It stays a tab stop, and says it is disabled.'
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
