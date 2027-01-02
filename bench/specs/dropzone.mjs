import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'upload',
		target: { css: 'input[type="file"]' },
		result: { visible: '[data-bench-probe="files"] li' }
	},
	hk: {
		imports: [ns('Dropzone', 'dropzone')],
		script: `let files = $state<File[]>([]);`,
		markup: `<div class="flex w-80 flex-col gap-2" data-bench-probe="files">
	<Dropzone.Root
		aria-label="Lab results {tick}"
		accept=".pdf,image/*"
		multiple
		hint="PDF or images, up to 10 MB"
		onFilesPicked={(picked: File[]) => (files = [...files, ...picked])}
	/>
	<Dropzone.Files bind:files />
</div>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
