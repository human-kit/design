<script lang="ts" module>
	export type Person = {
		name: string;
		role: string;
		place: string;
		next: string;
		patients: number;
		years: number;
		rating: string;
	};

	export const lucia: Person = {
		name: 'Lucía Fernández',
		role: 'Gynaecologist',
		place: 'Rosario',
		next: 'Thu 8:30',
		patients: 214,
		years: 12,
		rating: '4.9'
	};

	export const martin: Person = {
		name: 'Martín Sosa',
		role: 'Senior embryologist, head of the cryopreservation laboratory',
		place: 'Córdoba',
		next: 'Today 14:00',
		patients: 388,
		years: 9,
		rating: '4.8'
	};
</script>

<script lang="ts">
	import * as Avatar from '@registry/ui/avatar';
	import * as Button from '@registry/ui/button';
	import Calendar from '@lucide/svelte/icons/calendar-plus';
	import Message from '@lucide/svelte/icons/message-circle';

	let { person }: { person: Person } = $props();
</script>

<div class="flex flex-col gap-3">
	<div class="flex items-center gap-3">
		<Avatar.Root name={person.name} size="lg" decorative />
		<div class="min-w-0">
			<p class="truncate font-semibold">{person.name}</p>
			<p class="text-small text-ink-muted">{person.role}</p>
			<p class="text-small text-ink-muted">{person.place}</p>
		</div>
	</div>
	<dl class="bg-ink/4 grid grid-cols-3 rounded-[var(--control-radius,0.5rem)] py-2 text-center">
		{#each [['Patients', person.patients], ['Years', person.years], ['Rating', person.rating]] as [term, value] (term)}
			<div class="flex flex-col-reverse">
				<dt class="text-small text-ink-muted">{term}</dt>
				<dd class="font-semibold tabular-nums">{value}</dd>
			</div>
		{/each}
	</dl>
	<p class="text-small text-ink-muted">
		Next free slot: <span class="text-ink">{person.next}</span>
	</p>
	<div class="grid grid-cols-2 gap-2">
		<Button.Root variant="filled"><Message />Message</Button.Root>
		<Button.Root><Calendar />Book</Button.Root>
	</div>
</div>
