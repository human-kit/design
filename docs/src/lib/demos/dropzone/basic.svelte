<script lang="ts">
	import * as Dropzone from '@registry/ui/dropzone';

	let files = $state<File[]>([]);
	let rejected = $state<string[]>([]);
	let announcement = $state('');

	function add(picked: File[]) {
		files = [...files, ...picked];
		rejected = [];
		announcement = `${picked.length} ${picked.length === 1 ? 'file' : 'files'} added`;
	}

	function reject(turned: File[]) {
		rejected = turned.map((file) => file.name);
		announcement = `${turned.length} ${turned.length === 1 ? 'file' : 'files'} not accepted`;
	}
</script>

<div class="flex w-80 flex-col gap-2">
	<Dropzone.Root
		aria-label="Lab results"
		accept=".pdf,image/*"
		multiple
		hint="PDF or images, up to 10 MB"
		{announcement}
		onFilesPicked={add}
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
