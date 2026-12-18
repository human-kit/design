<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['variants'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'filled', 'inline'],
			default: 'outline'
		},
		{ type: 'text', name: 'title', default: 'Drop files here' },
		{ type: 'text', name: 'hint', default: 'PDF or images, up to 10 MB' },
		{ type: 'boolean', name: 'multiple', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Dropzone from '@registry/ui/dropzone';
	import { type DropzoneVariant } from '@registry/ui/dropzone';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let files = $state<File[]>([]);
	let rejected = $state<string[]>([]);
	let announcement = $state('');

	// One file replaces the last; with `multiple` they add up.
	function add(picked: File[], multiple: boolean) {
		files = multiple ? [...files, ...picked] : picked.slice(0, 1);
		rejected = [];
		announcement = `${picked.length} ${picked.length === 1 ? 'file' : 'files'} added`;
	}

	function reject(turned: File[]) {
		rejected = turned.map((file) => file.name);
		announcement = `${turned.length} not accepted`;
	}

	function code(values: Values) {
		// The title is always written, as the panel's short default is not the component's; an
		// emptied one is left out, and the component's own line shows.
		const title = values.title ? ` title="${values.title}"` : '';
		// An emptied hint is left out, as the component then draws no second line.
		const hint = values.hint ? ` hint="${values.hint}"` : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Dropzone from '$lib/components/ui/dropzone';

	let files = $state<File[]>([]);
</${'script'}>

<Dropzone.Root
	aria-label="Lab results"
	accept=".pdf,image/*"${props(values, controls, ['title', 'hint'])}${title}${hint}
	onFilesPicked={(picked) => (files = picked)}
/>
<Dropzone.Files bind:files />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<div class="flex w-80 flex-col gap-2">
			<Dropzone.Root
				aria-label="Lab results"
				accept=".pdf,image/*"
				variant={values.variant as DropzoneVariant}
				title={(values.title as string) || undefined}
				hint={(values.hint as string) || undefined}
				multiple={values.multiple as boolean}
				disabled={values.disabled as boolean}
				{announcement}
				onFilesPicked={(picked) => add(picked, values.multiple as boolean)}
				onFilesRejected={reject}
			/>
			<Dropzone.Files bind:files onRemove={(file) => (announcement = `${file.name} removed`)} />
			{#if rejected.length > 0}
				<p class="text-caption text-danger-ink font-medium">
					{rejected.join(', ')}
					{rejected.length === 1 ? 'is' : 'are'} not accepted.
				</p>
			{/if}
		</div>
	{/snippet}
</Playground>
