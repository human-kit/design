<script lang="ts">
	import * as Avatar from '@registry/ui/avatar';
	import * as Badge from '@registry/ui/badge';
	import * as DescriptionList from '@registry/ui/description-list';
	import * as Separator from '@registry/ui/separator';

	const patients = [
		{ name: 'Ana María Ruiz', meta: 'IVF · day 9' },
		{ name: 'Lucía Fernández', meta: 'Frozen transfer' },
		{ name: 'Valentina Gómez Arango', meta: 'Egg freezing' },
		{ name: 'Sofía Herrera', meta: 'First visit' },
		{ name: 'Mariana López', meta: 'IUI · day 12' }
	];

	// The list width in percent of the row. A drag measures the list through `aria-controls`,
	// so the line stays under the pointer, and the limits keep both sides readable.
	let size = $state(40);
</script>

<div class="bg-surface flex h-64 w-[600px] max-w-full overflow-hidden rounded-xl shadow-sm">
	<ul
		id="split-list"
		aria-label="Patients"
		class="flex min-w-0 shrink-0 flex-col gap-px overflow-hidden py-1.5"
		style:width="{size}%"
	>
		{#each patients as patient, i (patient.name)}
			<li
				aria-current={i === 0 ? 'true' : undefined}
				class="text-ink-muted aria-[current=true]:bg-hover aria-[current=true]:text-ink mx-1.5 flex min-w-0 items-center gap-2 rounded-lg px-1.5 py-1.5"
			>
				<Avatar.Root name={patient.name} />
				<span class="flex min-w-0 flex-1 flex-col">
					<span class="text-body truncate font-medium">{patient.name}</span>
					<span class="text-small text-ink-subtle truncate">{patient.meta}</span>
				</span>
			</li>
		{/each}
	</ul>
	<Separator.Root
		orientation="vertical"
		bind:value={size}
		min={20}
		max={80}
		aria-label="Resize the patient list"
		aria-controls="split-list"
	/>
	<div class="flex min-w-0 flex-1 flex-col gap-4 overflow-hidden p-4">
		<div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
			<Avatar.Root name="Ana María Ruiz" size="lg" />
			<div class="flex min-w-32 flex-1 flex-col">
				<span class="text-body text-ink truncate font-medium">Ana María Ruiz</span>
				<span class="text-small text-ink-subtle truncate">IVF, second cycle</span>
			</div>
			<Badge.Root tone="blue" class="shrink-0">Stimulation</Badge.Root>
		</div>
		<DescriptionList.Root class="[--dl-term:4.5rem]">
			<DescriptionList.Item>
				<DescriptionList.Term>Next</DescriptionList.Term>
				<DescriptionList.Details>Ultrasound, 3 Dec, 8:30</DescriptionList.Details>
			</DescriptionList.Item>
			<DescriptionList.Item>
				<DescriptionList.Term>Doctor</DescriptionList.Term>
				<DescriptionList.Details>Dr. Julián Ortega</DescriptionList.Details>
			</DescriptionList.Item>
			<DescriptionList.Item>
				<DescriptionList.Term>Follicles</DescriptionList.Term>
				<DescriptionList.Details>Six at 15 mm or more</DescriptionList.Details>
			</DescriptionList.Item>
		</DescriptionList.Root>
	</div>
</div>
