<script lang="ts">
	import * as Shimmer from '@registry/ui/shimmer';
</script>

<Shimmer.Root>
	<Shimmer.Indicator variant="spinner" />
	<Shimmer.Status
		labels={[
			'Searching the patients of Rosario',
			'Reading 48 histories',
			'Comparing the lab results'
		]}
	/>
</Shimmer.Root>
