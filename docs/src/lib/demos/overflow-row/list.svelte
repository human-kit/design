<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import type { BadgeTone } from '@registry/ui/badge';
	import * as OverflowRow from '@registry/ui/overflow-row';

	type Flag = { label: string; tone: BadgeTone };

	const patients: { id: string; name: string; flags: Flag[] }[] = [
		{
			id: 'p1',
			name: 'Ana Gómez',
			flags: [
				{ label: 'Latex allergy', tone: 'red' },
				{ label: 'Consent pending', tone: 'amber' },
				{ label: 'Interpreter', tone: 'blue' },
				{ label: 'Day 12', tone: 'gray' }
			]
		},
		{
			id: 'p2',
			name: 'Lucía Pérez',
			flags: [{ label: 'Day 3', tone: 'gray' }]
		},
		{
			id: 'p3',
			name: 'Marta Fernández Díaz',
			flags: [
				{ label: 'High risk', tone: 'red' },
				{ label: 'Donor match', tone: 'green' },
				{ label: 'Lab results due', tone: 'amber' }
			]
		}
	];
</script>

<!-- The name keeps its width; the flags take the rest of the line, a `min-w-0` box the row
	measures, and fold into the chip from the end. They start at the left of their box: pushed to
	its right end, they would slide over once the page runs and the row drops what does not fit. -->
<ul class="divide-line w-full max-w-104 divide-y" aria-label="Today's patients">
	{#each patients as patient (patient.id)}
		<li class="text-body flex h-8 items-center gap-3">
			<span class="text-ink w-40 shrink-0 truncate font-medium">{patient.name}</span>
			<div class="min-w-0 flex-1">
				<OverflowRow.Root
					items={patient.flags}
					getKey={(flag) => flag.label}
					getLabel={(flag) => flag.label}
					moreLabel="more flags"
				>
					{#snippet children({ item })}
						<Badge.Root variant="outline" tone={item.tone}>{item.label}</Badge.Root>
					{/snippet}
				</OverflowRow.Root>
			</div>
		</li>
	{/each}
</ul>
