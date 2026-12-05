<script lang="ts">
	import * as Clock from '@registry/ui/clock';

	let value = $state<string | null>('10:00');
</script>

<Clock.Root
	label="Consultation"
	bind:value
	hourCycle={24}
	minuteStep={15}
	minValue="08:00"
	maxValue="17:45"
/>
