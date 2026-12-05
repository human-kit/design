<script lang="ts">
	import * as Progress from '@registry/ui/progress';
</script>

<div class="w-72">
	<Progress.Root
		label="Storage used"
		value={340}
		max={1024}
		format={{ style: 'unit', unit: 'megabyte', maximumFractionDigits: 0 }}
		getValueText={(text) => `${text} of 1,024 MB`}
	/>
</div>
