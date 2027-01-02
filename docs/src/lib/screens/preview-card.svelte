<script lang="ts">
	import * as PreviewCard from '@registry/ui/preview-card';
	import * as Avatar from '@registry/ui/avatar';
	import * as Button from '@registry/ui/button';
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

	const julieta: Person = {
		name: 'Julieta Acosta',
		role: 'Nurse coordinator',
		place: 'Rosario',
		next: 'Fri 9:00',
		patients: 162,
		years: 6,
		rating: '5.0'
	};
</script>

{#snippet card(person: Person)}
	<div class="flex flex-col gap-3">
		<div class="flex items-center gap-3">
			<Avatar.Root name={person.name} size="lg" decorative />
			<div class="min-w-0">
				<p class="truncate font-semibold">{person.name}</p>
				<p class="text-small text-ink-muted">{person.role}</p>
				<p class="text-small text-ink-muted">{person.place}</p>
			</div>
		</div>
		<dl
			class="bg-ink/4 corner-control grid grid-cols-3 rounded-[var(--control-radius,0.5rem)] py-2 text-center"
		>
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
{/snippet}

<div class="text-body text-ink flex w-full max-w-xl flex-col gap-6 text-left">
	<dl class="bg-surface grid grid-cols-3 rounded-xl py-3 text-center shadow-sm">
		{#each [['Cycle', '2'], ['Day', '5'], ['Embryos', '3']] as [term, value] (term)}
			<div class="flex flex-col-reverse">
				<dt class="text-small text-ink-muted">{term}</dt>
				<dd class="text-xl font-semibold tabular-nums">{value}</dd>
			</div>
		{/each}
	</dl>
	<PreviewCard.Root>
		<header class="flex flex-col gap-1">
			<p class="text-small text-ink-muted">Care notes · 18 December</p>
			<p class="text-2xl font-semibold tracking-tight">Camila Benítez, transfer day</p>
		</header>
		<article class="flex flex-col gap-4 text-[1.0625rem] leading-7">
			<p>
				The transfer went well. <PreviewCard.Trigger href="#lucia" payload={lucia}
					>Lucía Fernández</PreviewCard.Trigger
				> placed a single blastocyst a little after nine, graded that morning by
				<PreviewCard.Trigger href="#martin" payload={martin}>Martín Sosa</PreviewCard.Trigger>.
			</p>
			<p class="text-ink-muted">
				Camila rested for twenty minutes and left with her partner. <PreviewCard.Trigger
					href="#julieta"
					payload={julieta}>Julieta Acosta</PreviewCard.Trigger
				> will call on Friday about the medication, and the blood test is on the 29th.
			</p>
		</article>
		<ul class="bg-surface divide-line divide-y rounded-xl shadow-sm">
			{#each [lucia, martin, julieta] as person (person.name)}
				<li class="flex items-center gap-3 px-3 py-2.5">
					<Avatar.Root name={person.name} decorative />
					<span class="min-w-0 flex-1 truncate">{person.name}</span>
					<span class="text-small text-ink-muted tabular-nums">{person.next}</span>
				</li>
			{/each}
		</ul>
		<PreviewCard.Content>
			{#snippet children({ payload }: { payload: Person })}
				{@render card(payload)}
			{/snippet}
		</PreviewCard.Content>
	</PreviewCard.Root>
</div>
