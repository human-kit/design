<script lang="ts">
	import * as ScrollArea from '@registry/ui/scroll-area';

	const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
	const rooms = Array.from({ length: 10 }, (_, index) => `Room ${index + 1}`);
</script>

<ScrollArea.Root
	label="Bookings of the week"
	orientation="both"
	visibility="always"
	class="bg-surface shadow-control h-56 w-72 rounded-xl"
>
	<table class="text-body text-ink w-max">
		<thead>
			<tr>
				<th class="px-3 py-2 text-left font-medium">Room</th>
				{#each days as day (day)}
					<th class="px-3 py-2 text-right font-medium">{day}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rooms as room, row (room)}
				<tr class="border-line border-t">
					<td class="px-3 py-2 whitespace-nowrap">{room}</td>
					{#each days as day, column (day)}
						<td class="px-3 py-2 text-right tabular-nums">{((row + 2) * (column + 3)) % 9}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</ScrollArea.Root>
