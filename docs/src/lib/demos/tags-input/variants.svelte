<script lang="ts">
	import * as TagsInput from '@registry/ui/tags-input';

	const variants = ['outline', 'filled', 'ghost', 'underline'] as const;
</script>

<div class="flex w-72 max-w-full flex-col gap-3">
	{#each variants as variant (variant)}
		<TagsInput.Root
			{variant}
			aria-label="Topics, {variant}"
			defaultValue={['FIV', 'Ovodonación']}
		/>
	{/each}
</div>
