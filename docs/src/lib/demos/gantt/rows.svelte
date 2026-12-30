<script lang="ts">
	import * as Gantt from '@registry/ui/gantt';
	import { bookings, rooms } from './data';

	let tasks = $state.raw(bookings);
</script>

<Gantt.Root
	bind:tasks
	rows={rooms}
	scale="hour"
	unitWidth={96}
	timeZone="America/Argentina/Buenos_Aires"
	class="w-full"
>
	<Gantt.Chart labelHeader={header} />
</Gantt.Root>

{#snippet header()}Room{/snippet}
