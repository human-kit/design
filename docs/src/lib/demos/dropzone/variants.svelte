<script lang="ts">
	import * as Dropzone from '@registry/ui/dropzone';
</script>

<div class="grid w-full max-w-xl gap-3 sm:grid-cols-2">
	<Dropzone.Root aria-label="Lab results" variant="filled" hint="PDF or images, up to 10 MB" />
	<div class="flex flex-col justify-end">
		<Dropzone.Root aria-label="More files" variant="inline" hint="PDF or images, up to 10 MB" />
	</div>
</div>
