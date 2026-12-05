<script lang="ts">
	import * as TimePicker from '@registry/ui/time-picker';

	let value = $state<string | null>(null);
</script>

<TimePicker.Root aria-label="Appointment time" bind:value class="w-32" />
