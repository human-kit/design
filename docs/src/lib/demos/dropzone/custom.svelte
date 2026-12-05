<script lang="ts">
	import * as Dropzone from '@registry/ui/dropzone';
	import ImageUp from '@lucide/svelte/icons/image-up';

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
		aria-label="Ultrasound images"
		accept="image/*"
		multiple
		{announcement}
		onFilesPicked={add}
		onFilesRejected={reject}
	>
		{#snippet children({ dragging })}
			<ImageUp class="text-ink-muted size-5 stroke-[1.75]" aria-hidden="true" />
			<span class="font-medium">
				{dragging ? 'Let go to add the images' : 'Add ultrasound images'}
			</span>
		{/snippet}
	</Dropzone.Root>
	<Dropzone.Files bind:files onRemove={(file) => (announcement = `${file.name} removed`)} />
	{#if rejected.length > 0}
		<p class="text-caption text-danger-ink font-medium">
			{rejected.join(', ')}
			{rejected.length === 1 ? 'is' : 'are'} not accepted.
		</p>
	{/if}
</div>
