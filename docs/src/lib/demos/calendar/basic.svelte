<script lang="ts">
	import * as Calendar from '@registry/ui/calendar';

	let value = $state<string | null>('2026-11-20');
</script>

<Calendar.Root aria-label="Appointment day" bind:value />
