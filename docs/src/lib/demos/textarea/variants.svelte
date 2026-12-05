<script lang="ts">
	import * as Textarea from '@registry/ui/textarea';
</script>

<div class="flex w-96 flex-col gap-4">
	<Textarea.Root aria-label="Default" placeholder="Default" />
	<Textarea.Root aria-label="Filled" variant="filled" placeholder="Filled" />
	<Textarea.Root aria-label="Underline" variant="underline" placeholder="Underline" minRows={1} />
</div>
