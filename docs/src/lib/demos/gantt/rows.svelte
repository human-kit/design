<script lang="ts">
	import * as Gantt from '@registry/ui/gantt';
	import { bookings, rooms } from './data';

	let tasks = $state.raw(bookings);
</script>

<Gantt.Root
	bind:tasks
	rows={rooms}
	scale="hour"
	timeZone="America/Argentina/Buenos_Aires"
	start="2026-03-09"
	end="2026-03-09"
	defaultDate="2026-03-09"
	class="w-full"
>
	<Gantt.Chart labelHeader={header} />
</Gantt.Root>

{#snippet header()}Room{/snippet}
