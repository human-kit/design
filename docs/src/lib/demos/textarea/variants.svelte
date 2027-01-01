<script lang="ts">
	import * as Textarea from '@registry/ui/textarea';
</script>

<div class="flex w-96 flex-col gap-4">
	<Textarea.Root aria-label="Outline" variant="outline" placeholder="Outline" />
	<Textarea.Root aria-label="Filled" placeholder="Filled" />
	<Textarea.Root aria-label="Ghost" variant="ghost" placeholder="Ghost" />
	<Textarea.Root aria-label="Underline" variant="underline" placeholder="Underline" minRows={1} />
</div>
