<script lang="ts">
	import * as Slider from '@registry/ui/slider';

	let age = $state([25, 40]);
</script>

<Slider.Root
	class="w-72"
	label="Age"
	bind:value={age}
	min={18}
	max={65}
	minStepsBetweenThumbs={1}
	thumbLabels={['Youngest', 'Oldest']}
/>
