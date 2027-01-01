import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import * as Dropzone from '$lib/components/ui/dropzone';

	function upload(files: File[]) {}
</${'script'}>

<Dropzone.Root aria-label="Lab results" accept=".pdf,image/*" multiple onFilesPicked={upload} />`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		basic: {
			title: 'Reading the files',
			description:
				'`onFilesPicked` hands you the native `File` objects, from the picker, a drop or a paste alike. The zone stores nothing: keep the list yourself, and say what happened in `announcement`.'
		},
		custom: {
			title: 'Your own content',
			description:
				'Give `children` to draw something else inside the zone. The snippet receives `dragging`, so the words can change while a file is held over it.'
		}
	},
	guidelines: [
		'Use `outline` where the zone sits on the page or in an empty form: the dashed edge says it takes something.',
		'Use `filled` on a card, where a dashed edge would be one frame too many.',
		'Use `inline` at the foot of a card or under a list of files already added, where a tall zone would push the content down.',
		'Say in `hint` what it takes and how much: "PDF or images, up to 10 MB". Give the same rule in `accept`, so a dropped file of another kind is filtered out.',
		'Handle `onFilesRejected` when the kinds are strict: a file filtered out without a word reads as a zone that did not work.'
	],
	accessibility: [
		'The zone is a native `<button>`: Tab reaches it, and Enter or Space opens the file picker. That is the way in for anyone who cannot drag.',
		'A paste while the zone has the focus counts as a drop.',
		'Give it a name with `aria-label`, or `aria-labelledby` pointing at a visible label.',
		'A drop does not move the focus, so a screen reader hears nothing on its own. Put the result in `announcement`, "2 files added", and it is read out politely.',
		'The focus ring shows for the keyboard only. `disabled` takes the zone out of the tab order.',
		'`Dropzone.Files` cuts a long name at the middle of what fits, `1797288114184…10336580.jpg`, with the extension whole, and again as the width changes. A screen reader hears the whole name, and a copy of the row takes it whole. Before the page has run, the cut is by CSS alone, near the end of the name. The split, its classes and the fit are the `middle-truncate` lib, `splitMiddle()`, `middleTruncate` and `{@attach fitMiddle(name)}`, for your own lists of files.'
	],
	api: [
		{
			part: 'Dropzone.Root',
			note: 'Plus every attribute of a native `<button>` but `type`, which is always `button`.',
			props: [
				{
					name: 'variant',
					type: "'outline' | 'filled' | 'inline'",
					default: "'outline'",
					description: 'The box around the content. `inline` lays it out on one line.'
				},
				{
					name: 'title',
					type: 'string',
					default: "'Drop files here, or click to choose'",
					description: 'The line that says what to do.'
				},
				{
					name: 'hint',
					type: 'string',
					description: 'A quieter line under it: the kinds of file, the size it takes.'
				},
				{
					name: 'accept',
					type: 'string',
					description:
						'The kinds of file it takes, as the native `accept`. It also filters drops and pastes. Add extensions (`.pdf`) next to MIME types: a file with no type only matches an extension.'
				},
				{
					name: 'multiple',
					type: 'boolean',
					default: 'false',
					description: 'Takes more than one file. Without it, only the first file is sent.'
				},
				{
					name: 'onFilesPicked',
					type: '(files: File[]) => void',
					description: 'Called with the accepted files of a pick, a drop or a paste.'
				},
				{
					name: 'onFilesRejected',
					type: '(files: File[]) => void',
					description: 'Called with the files that `accept` filtered out.'
				},
				{
					name: 'announcement',
					type: 'string',
					description: 'A message for a screen reader, read out in a polite live region.'
				},
				{
					name: 'disabled',
					type: 'boolean',
					default: 'false',
					description: 'Turns the zone off and takes it out of the tab order.'
				},
				{
					name: 'children',
					type: 'Snippet<[DropzoneRenderState]>',
					description:
						'Your own content in place of the icon, title and hint. It receives `dragging`, `hovered`, `focused`, `focusVisible` and `disabled`.'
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
