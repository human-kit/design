<script lang="ts">
	import * as Clock from '@registry/ui/clock';

	let value = $state<string | null>('09:30');
</script>

<Clock.Root label="Appointment" bind:value minuteStep={5} hourCycle={24} />
