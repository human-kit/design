<script lang="ts">
	import * as TagsInput from '@registry/ui/tags-input';

	let topics = $state(['FIV', 'Ovodonación']);
</script>

<TagsInput.Root class="w-72" aria-label="Topics" placeholder="Add a topic" bind:value={topics} />
