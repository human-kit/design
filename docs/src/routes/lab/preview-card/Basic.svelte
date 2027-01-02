<script lang="ts">
	import * as Avatar from '@registry/ui/avatar';
	import * as Button from '@registry/ui/button';
	import * as PreviewCard from '@registry/ui/preview-card';
	import Calendar from '@lucide/svelte/icons/calendar-plus';
	import Message from '@lucide/svelte/icons/message-circle';

	type Person = {
		name: string;
		role: string;
		place: string;
		next: string;
		patients: number;
		years: number;
		rating: string;
	};

	const lucia: Person = {
		name: 'Lucía Fernández',
		role: 'Gynaecologist',
		place: 'Rosario',
		next: 'Thu 8:30',
		patients: 214,
		years: 12,
		rating: '4.9'
	};

	const martin: Person = {
		name: 'Martín Sosa',
		role: 'Senior embryologist, head of the cryopreservation laboratory',
		place: 'Córdoba',
		next: 'Today 14:00',
		patients: 388,
		years: 9,
		rating: '4.8'
	};
</script>

<PreviewCard.Root>
	<p class="text-body text-ink-muted max-w-sm">
		The transfer was done by <PreviewCard.Trigger href="#lucia" payload={lucia}
			>Lucía Fernández</PreviewCard.Trigger
		> and the embryo was graded by <PreviewCard.Trigger href="#martin" payload={martin}
			>Martín Sosa</PreviewCard.Trigger
		>.
	</p>
	<PreviewCard.Content>
		{#snippet children({ payload }: { payload: Person })}
			<div class="flex flex-col gap-3">
				<div class="flex items-center gap-3">
					<Avatar.Root name={payload.name} size="lg" decorative />
					<div class="min-w-0">
						<p class="truncate font-semibold">{payload.name}</p>
						<p class="text-small text-ink-muted">{payload.role}</p>
						<p class="text-small text-ink-muted">{payload.place}</p>
					</div>
				</div>
				<dl
					class="bg-ink/4 corner-control grid grid-cols-3 rounded-[var(--control-radius,0.5rem)] py-2 text-center"
				>
					{#each [['Patients', payload.patients], ['Years', payload.years], ['Rating', payload.rating]] as [term, value] (term)}
						<div class="flex flex-col-reverse">
							<dt class="text-small text-ink-muted">{term}</dt>
							<dd class="font-semibold tabular-nums">{value}</dd>
						</div>
					{/each}
				</dl>
				<p class="text-small text-ink-muted">
					Next free slot: <span class="text-ink">{payload.next}</span>
				</p>
				<div class="grid grid-cols-2 gap-2">
					<Button.Root variant="filled"><Message />Message</Button.Root>
					<Button.Root><Calendar />Book</Button.Root>
				</div>
			</div>
		{/snippet}
	</PreviewCard.Content>
</PreviewCard.Root>
