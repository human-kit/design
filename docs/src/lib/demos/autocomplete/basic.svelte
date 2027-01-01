<script lang="ts">
	import * as Autocomplete from '@registry/ui/autocomplete';

	const tests = [
		'Blood count',
		'Blood glucose',
		'Cholesterol',
		'Ferritin',
		'Hemoglobin A1c',
		'Liver panel',
		'Thyroid panel',
		'Vitamin D'
	];
</script>

<!-- It has no card of its own: here a card holds it, as a panel or a popover would. -->
<div class="bg-surface w-60 rounded-[var(--panel-radius,0.75rem)] shadow-sm">
	<Autocomplete.Root>
		<Autocomplete.Input aria-label="Search tests" placeholder="Search tests…" />
		<Autocomplete.List aria-label="Tests">
			{#each tests as test (test)}
				<Autocomplete.Item id={test}>{test}</Autocomplete.Item>
			{/each}
			<Autocomplete.Empty>No tests match</Autocomplete.Empty>
		</Autocomplete.List>
	</Autocomplete.Root>
</div>
