<script lang="ts">
	import * as Rating from '@registry/ui/rating';

	let score = $state(3.5);
</script>

<Rating.Root label="Clinic score" bind:value={score} precision={0.5} showValue />
