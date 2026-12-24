import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Reasoning from '$lib/components/ui/reasoning';

	let { streaming, text, steps } = $props();
</${'script'}>

<Reasoning.Root {streaming} autoOpen autoCollapse>
	<Reasoning.Trigger />
	<Reasoning.Content>
		<p>{text}</p>
		<Reasoning.Steps aria-label="Steps">
			{#each steps as step (step.id)}
				<Reasoning.Step kind={step.kind} status={step.status} label={step.label}>
					<Reasoning.StepTrigger />
					<Reasoning.StepContent>{step.detail}</Reasoning.StepContent>
				</Reasoning.Step>
			{/each}
		</Reasoning.Steps>
		<Reasoning.JumpToLatest />
	</Reasoning.Content>
</Reasoning.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		live: {
			title: 'A run as it streams',
			description:
				'A timer pushes the words and the steps, as a model does. The content opens with the run (`autoOpen`), follows the new text to its end, and closes a second after the run (`autoCollapse`). Scroll up while it streams: the content stays where you are and "Jump to latest" comes up. Open or close it during the run and it stays as you left it.'
		},
		finished: {
			title: 'A run that ended',
			description:
				'For a message loaded after its run, give the trigger its `startedAt` and `endedAt`: it renders settled on the server, "Thought for 12s", with the content in the page and closed.'
		},
		error: {
			title: 'A tool that failed',
			description:
				'A step with `status="error"` takes the danger ink on its label and its mark, and a second line under the label says "Failed after 4s", or "Failed" when the time is not known, with `Reasoning.StepRetry` next to it. The words are the `stepFailed`, `stepFailedAfter` and `retry` labels. The retry is the kit\'s quiet button: grey under the pointer, never red.'
		},
		sources: {
			title: 'Sources',
			description:
				'A row of chips, the site of each page, opens on their list with the title and the address. In a step it holds the pages of that step; at the foot of the content, those of the whole run.'
		}
	},
	guidelines: [
		'Use it under an answer, for the work behind it: what the agent thought, which tools it called and what it read. For a status alone, with nothing to open, use a Shimmer.',
		'Give the data as props and change them as the agent streams: a string of text and an array of steps in a keyed `{#each}`. The component has no function to add text.',
		'Name each step as a verb in its present form ("Searching the guard schedule"): the running step lends its label to the trigger. Its `kind` picks the mark: `thinking`, `search`, `tool`, `read`, `code`, or a dot for any other.',
		'Put the arguments and the result of a tool call in `Reasoning.StepInput` and `Reasoning.StepOutput`. They open closed; their copy button writes to the clipboard unless you give `onCopy`.',
		'`ghost` sits in the flow of a message. Take `outline` or `filled` where the reasoning stands apart from the text around it, as a card in a log.',
		'The content scrolls past `maxHeight`, 16rem by default. Keep `Reasoning.JumpToLatest` last in it.'
	],
	accessibility: [
		'The trigger is a button with `aria-expanded` and `aria-controls`, inside the Shimmer\'s polite `role="status"` region: a change of its words is read once. The seconds are hidden while they count and read once at the end.',
		'The content is a `role="region"` named by the trigger, and takes the focus for the keyboard\'s scroll. It is not a live region: a screen reader does not read each new word.',
		'The steps are a `role="list"`. The arrow keys, `Home` and `End` move between their triggers. Each trigger says its status in words ("Running", "Done", "Pending"); a failed one is described by its line, "Failed after 4s", so a failure is never told by colour alone. The marks and the signs are decoration.',
		'When "Jump to latest" or "Retry" goes away with the focus on it, the focus moves to the content or to the step: it is never lost.',
		'The copy button is named "Copy", and a status says "Copied" once the check replaces its icon.',
		"With reduced motion the sweep, the spinner and the height's motion stop. The time keeps counting."
	],
	api: [
		{
			part: 'Reasoning.Root',
			note: 'Plus every attribute of a `<div>`, `open` with `bind:open`, `defaultOpen`, `controlledOpen`, `onOpenChange` and `disabled`.',
			props: [
				{
					name: 'streaming',
					type: 'boolean',
					default: 'false',
					description:
						'The agent thinks: the line shimmers and counts, and the content follows the new text.'
				},
				{
					name: 'autoOpen',
					type: 'boolean',
					default: 'false',
					description: 'Opens the content when `streaming` comes on.'
				},
				{
					name: 'autoCollapse',
					type: 'boolean',
					default: 'false',
					description:
						'Closes the content `collapseDelay` after the run. A user who opened or closed it during the run keeps it as they set it.'
				},
				{ name: 'collapseDelay', type: 'number', default: '1000', description: 'In milliseconds.' },
				{
					name: 'variant',
					type: "'ghost' | 'outline' | 'filled'",
					default: "'ghost'",
					description: 'In the flow of a message, on a card, or on a soft grey panel.'
				},
				{
					name: 'size',
					type: "'sm' | 'default' | 'lg'",
					default: "'default'",
					description:
						'The type of the line (12, 13 and 14px; 13, 16 and 17 on touch) and, a step smaller, of the content. The rows, the marks and their gap follow.'
				}
			]
		},
		{
			part: 'Reasoning.Trigger',
			note: 'Plus every attribute of a `<button>`.',
			props: [
				{
					name: 'children',
					type: 'Snippet<[{ streaming, open, label }]>',
					description:
						'The status line in place of the default one. Use `Shimmer.Text` and `Shimmer.Elapsed` in it.'
				},
				{
					name: 'thinkingLabel',
					type: 'string',
					default: "'Thinking'",
					description: 'The words while it streams and no step runs.'
				},
				{
					name: 'doneLabel',
					type: 'string',
					default: "'Thought for'",
					description: 'The words before the time, once the run ends.'
				},
				{
					name: 'startedAt / endedAt',
					type: 'Date | number',
					description: "The run's start and end, for a run that ended before the page loaded."
				},
				{
					name: 'duration',
					type: 'number',
					default: '2200',
					description: 'The time of one pass of the sweep, in milliseconds.'
				}
			]
		},
		{
			part: 'Reasoning.Content',
			note: 'Plus every attribute of a `<div>`. Kept in the page while closed.',
			props: [
				{
					name: 'maxHeight',
					type: 'string',
					default: "'16rem'",
					description: 'The tallest it grows before it scrolls, as a CSS length.'
				},
				{
					name: 'threshold',
					type: 'number',
					default: '8',
					description: 'The distance from the end, in pixels, that still counts as the end.'
				},
				{
					name: 'onAtBottomChange',
					type: '(atBottom: boolean) => void',
					description: 'Called when the content comes to its end, or leaves it.'
				}
			]
		},
		{
			part: 'Reasoning.JumpToLatest',
			note: 'Plus every attribute of a `<button>`. Shown while the content is open and away from its end, during a run. After it, only a reader who was still up the text keeps it, until they reach the end or close the content.',
			props: [
				{
					name: 'children',
					type: 'Snippet',
					default: '"Jump to latest"',
					description: 'The words of the pill, after its arrow.'
				}
			]
		},
		{
			part: 'Reasoning.Steps',
			note: 'Plus every attribute of a `<div>`: give it an `aria-label`.',
			props: [
				{
					name: 'loop',
					type: 'boolean',
					default: 'true',
					description: 'The arrow keys go back to the first trigger after the last one.'
				}
			]
		},
		{
			part: 'Reasoning.Step',
			note: 'Plus every attribute of a `<div>`, `open` with `bind:open`, `defaultOpen` and `onOpenChange`.',
			props: [
				{
					name: 'kind',
					type: 'string',
					description: "The mark: `'thinking'`, `'search'`, `'tool'`, `'read'`, `'code'`, or a dot."
				},
				{
					name: 'status',
					type: "'pending' | 'running' | 'done' | 'error'",
					default: "'done'",
					description:
						'A hollow dot waiting, a spinner on the mark and a sweep on the label running, a check done, the danger ink on an error.'
				},
				{ name: 'label', type: 'string', description: 'The words of the step.' },
				{
					name: 'duration',
					type: 'number',
					description:
						'Its time in milliseconds. Or `startedAt` and `endedAt`, and it counts while it runs.'
				},
				{ name: 'onRetry', type: '() => void', description: 'Called by `Reasoning.StepRetry`.' },
				{ name: 'icon', type: 'Snippet', description: "A mark of its own in place of the kind's." }
			]
		},
		{
			part: 'Reasoning.StepTrigger',
			note: 'Plus every attribute of a `<button>`. Without children: the label, the time, the status and the chevron.',
			props: [
				{
					name: 'showDuration',
					type: 'boolean',
					default: 'true',
					description: 'Shows the time of the step, when it is known.'
				}
			]
		},
		{
			part: 'Reasoning.StepLabel',
			note: "Plus every attribute of a `<span>`. The step's `label`, crossed by the sweep while it runs.",
			props: []
		},
		{
			part: 'Reasoning.StepContent',
			note: "Plus every attribute of a `<div>`. The step's detail, kept in the page while closed.",
			props: []
		},
		{
			part: 'Reasoning.StepInput / Reasoning.StepOutput',
			note: 'Plus every attribute of a `<div>`, `open` with `bind:open` and `defaultOpen`. Without children: the header, the copy button and the code.',
			props: [
				{ name: 'value', type: 'string', description: 'The arguments or the result, as text.' },
				{
					name: 'label',
					type: 'string',
					default: "'Input' / 'Output'",
					description: 'The words of the header.'
				},
				{
					name: 'onCopy',
					type: '(value: string) => void',
					description: 'Called by the copy button. Without it, the value goes to the clipboard.'
				}
			]
		},
		{
			part: 'Reasoning.StepCopy / Reasoning.StepRetry',
			note: 'Plus every attribute of a `<button>`. The retry shows only on a step with the `error` status.',
			props: []
		},
		{
			part: 'Reasoning.Sources',
			note: 'Plus every attribute of a `<div>`, `open` with `bind:open` and `defaultOpen`. Without children: the chips and their list.',
			props: [
				{
					name: 'sources',
					type: '{ title, url, favicon? }[]',
					description: 'The pages. Without a `favicon`, a chip shows a globe.'
				}
			]
		},
		{
			part: 'Reasoning.SourcesTrigger',
			note: 'Plus every attribute of a `<button>`.',
			props: [
				{
					name: 'max',
					type: 'number',
					default: '3',
					description: 'How many chips the row shows before the "+N".'
				}
			]
		},
		{
			part: 'Reasoning.SourcesContent',
			note: 'Plus every attribute of a `<div>`. The list of the pages, each a link that opens in a new tab.',
			props: []
		}
	]
};
