import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as SettingsList from '$lib/components/ui/settings-list';
</${'script'}>

<SettingsList.Root>
	<SettingsList.Section title="Clinic" description="Shown on every invoice.">
		<SettingsList.Row label="Name">
			<SettingsList.Value>Clínica Palermo</SettingsList.Value>
		</SettingsList.Row>
		<SettingsList.Row label="Currency">
			<SettingsList.Value>Argentine peso</SettingsList.Value>
		</SettingsList.Row>
	</SettingsList.Section>
</SettingsList.Root>`;

export const doc: ComponentDoc = {
	usage,
	guidelines: [
		'Use a settings list for the preferences of an account, a clinic or a device: settings that take effect at once, read and changed one row at a time. For a form that is filled and then sent, use fields.',
		'Group the rows under a short title, and put what the group does in its `description`, under the box, rather than in every row.',
		'End a row with its value or its control: a `SettingsList.Value`, a switch, or a select with `look="inline"`. Lead it with a checkbox or a radio, with `leading`, as a list of options to tick.',
		'Give a row that opens another screen an `href`: it ends in a chevron, after its value if it has one.',
		'Use `outline` on the canvas, where each group is a card; `filled` on a white page or in a panel; `separated` for a long page that reads as one list; `ghost` inside a box that already holds it.',
		'Keep a row to its label and a short value. A description under the label is for what the setting changes, in one line.',
		'On a phone its selects open their options in a sheet, not in a popover over the next group: the default `presentation` of `Select.Content` does so.'
	],
	accessibility: [
		'Each section is a `role="group"` named by its title and described by its description: a screen reader announces the group as it enters it.',
		'Each row hands its control an id and the ids of its label and description, through `children(control)`. Spread them on the control: its name is the label, its description the line under it.',
		'The label is a `<label for>` the control and covers its row: a tap anywhere on the row reaches the control, as on a phone. The control stays above it, so a press on the control is its own.',
		'A select is named through its root: give `Select.Root` the row\'s `aria-labelledby`, and its name reads as the label and the value: "Currency, Argentine peso".',
		'A radio group around a few rows keeps its arrow keys: give `RadioGroup.Root` an `aria-label` with the question the title asks.',
		'The separators are drawn, not elements: they are not read.'
	],
	api: [
		{
			part: 'SettingsList.Root',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'variant',
					type: "'outline' | 'separated' | 'filled' | 'ghost'",
					default: "'outline'",
					description:
						'Each group a white card, a hairline between rows and around each group, a soft grey panel, or the rows alone.'
				}
			]
		},
		{
			part: 'SettingsList.Section',
			note: 'Plus every attribute of a `<div>`.',
			props: [
				{
					name: 'title',
					type: 'string',
					description: 'The title over the box. It names the group.'
				},
				{
					name: 'description',
					type: 'string',
					description: 'A line of help under the box. It describes the group.'
				}
			]
		},
		{
			part: 'SettingsList.Row',
			note: 'Plus every attribute of a `<div>`. A row is 32px under a mouse and 40 on touch, and grows with a description.',
			props: [
				{ name: 'label', type: 'string', description: 'The name of the setting.' },
				{ name: 'description', type: 'string', description: 'A line under the label.' },
				{
					name: 'leading',
					type: 'boolean',
					default: 'false',
					description: 'The control leads the row: a checkbox or a radio. Otherwise it ends it.'
				},
				{
					name: 'href',
					type: 'string',
					description:
						'Where the row goes. The label becomes the link, which covers the row, and a chevron ends it; `children` then draws a value, not a control.'
				},
				{
					name: 'id',
					type: 'string',
					description: "The control's id. One is made up when none is given."
				},
				{
					name: 'children',
					type: 'Snippet<[SettingsListControlProps]>',
					description:
						'The value or the control. It receives `id`, `aria-labelledby` and `aria-describedby`: spread them on the control.'
				}
			]
		},
		{
			part: 'SettingsList.Value',
			note: 'Plus every attribute of a `<span>`. A value that is read here and changed elsewhere, in the muted ink.',
			props: [{ name: 'class', type: 'string', description: 'Classes merged onto the value.' }]
		}
	]
};
