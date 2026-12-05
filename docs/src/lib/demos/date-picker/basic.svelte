<script lang="ts">
	import * as DatePicker from '@registry/ui/date-picker';

	let value = $state<string | null>(null);
</script>

<DatePicker.Root aria-label="Appointment day" bind:value class="w-40" />
