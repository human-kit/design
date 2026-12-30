<script lang="ts">
	import * as TagsInput from '@registry/ui/tags-input';

	const sizes = ['sm', 'default', 'lg'] as const;
</script>

<div class="flex w-72 max-w-full flex-col gap-3">
	{#each sizes as size (size)}
		<TagsInput.Root {size} aria-label="Topics, {size}" defaultValue={['FIV', 'Ovodonación']} />
	{/each}
</div>
