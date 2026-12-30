<script lang="ts">
	import * as TagsInput from '@registry/ui/tags-input';

	const tags = ['FIV', 'Ovodonación'];
</script>

<div class="flex w-72 max-w-full flex-col gap-3">
	<TagsInput.Root aria-label="Invalid topics" invalid defaultValue={tags} />
	<TagsInput.Root aria-label="Read-only topics" readonly defaultValue={tags} />
	<TagsInput.Root aria-label="Disabled topics" disabled defaultValue={tags} />
</div>
