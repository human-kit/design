<script lang="ts">
	import * as Slider from '@registry/ui/slider';

	let pain = $state(3);
</script>

<Slider.Root class="w-72" label="Pain" bind:value={pain} min={0} max={10} step={1} marks />
