<script lang="ts">
	import * as SearchField from '@registry/ui/search-field';

	let query = $state('');
</script>

<SearchField.Root
	class="w-64"
	aria-label="Search patients"
	placeholder="Name or ID"
	bind:value={query}
/>
