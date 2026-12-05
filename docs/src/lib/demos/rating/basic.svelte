<script lang="ts">
	import * as Rating from '@registry/ui/rating';

	let score = $state(4);
</script>

<Rating.Root label="How was the visit?" name="visit" bind:value={score} showValue />
