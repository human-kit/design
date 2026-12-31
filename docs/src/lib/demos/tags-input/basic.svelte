<script lang="ts">
	import * as TagsInput from '@registry/ui/tags-input';

	let studies = $state(['AMH', 'Ecografía']);
</script>

<TagsInput.Root
	class="w-72 max-w-full"
	aria-label="Studies requested"
	placeholder="Add a study"
	bind:value={studies}
/>
