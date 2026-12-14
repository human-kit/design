<script lang="ts">
	import * as Avatar from '@registry/ui/avatar';
	import * as Badge from '@registry/ui/badge';
	import * as DescriptionList from '@registry/ui/description-list';
	import * as Resizable from '@registry/ui/resizable';
	import * as ScrollArea from '@registry/ui/scroll-area';
	import * as Timeline from '@registry/ui/timeline';
	import type { BadgeTone } from '@registry/ui/badge';

	type Patient = {
		name: string;
		meta: string;
		stage: string;
		tone: BadgeTone;
		cycle: string;
		doctor: string;
		next: string;
		events: { title: string; time: string; datetime: string; tone: BadgeTone }[];
	};

	const patients: Patient[] = [
		{
			name: 'Ana María Ruiz',
			meta: 'IVF · day 9 of stimulation',
			stage: 'Stimulation',
			tone: 'blue',
			cycle: 'IVF, second cycle',
			doctor: 'Dr. Julián Ortega',
			next: 'Ultrasound, 3 Dec, 8:30',
			events: [
				{ title: 'Ultrasound', time: '1 Dec', datetime: '2026-12-01', tone: 'blue' },
				{ title: 'Stimulation started', time: '23 Nov', datetime: '2026-11-23', tone: 'gray' }
			]
		},
		{
			name: 'Lucía Fernández',
			meta: 'Frozen transfer · 26 Nov',
			stage: 'Waiting',
			tone: 'amber',
			cycle: 'Frozen embryo transfer',
			doctor: 'Dr. Camila Rojas',
			next: 'Blood test, 8 Dec, 7:00',
			events: [
				{ title: 'Embryo transfer', time: '26 Nov', datetime: '2026-11-26', tone: 'green' },
				{ title: 'Thawing', time: '26 Nov', datetime: '2026-11-26', tone: 'blue' }
			]
		},
		{
			name: 'Valentina Gómez Ferreyra',
			meta: 'Egg freezing · retrieval done',
			stage: 'Done',
			tone: 'green',
			cycle: 'Egg freezing',
			doctor: 'Dr. Julián Ortega',
			next: 'Follow-up call, 10 Dec',
			events: [
				{ title: 'Retrieval: 14 eggs', time: '28 Nov', datetime: '2026-11-28', tone: 'green' },
				{ title: 'Trigger shot', time: '26 Nov', datetime: '2026-11-26', tone: 'gray' }
			]
		},
		{
			name: 'Sofía Herrera',
			meta: 'First visit · 4 Dec',
			stage: 'New',
			tone: 'violet',
			cycle: 'Not started',
			doctor: 'Dr. Camila Rojas',
			next: 'First visit, 4 Dec, 10:00',
			events: [{ title: 'Referral received', time: '27 Nov', datetime: '2026-11-27', tone: 'gray' }]
		},
		{
			name: 'Mariana López',
			meta: 'IUI · day 12',
			stage: 'Stimulation',
			tone: 'blue',
			cycle: 'Intrauterine insemination',
			doctor: 'Dr. Julián Ortega',
			next: 'Insemination, 2 Dec, 9:00',
			events: [{ title: 'Ultrasound', time: '30 Nov', datetime: '2026-11-30', tone: 'blue' }]
		},
		{
			name: 'Daniela Castro',
			meta: 'Embryo culture · day 3',
			stage: 'Laboratory',
			tone: 'teal',
			cycle: 'IVF, first cycle',
			doctor: 'Dr. Camila Rojas',
			next: 'Transfer, 3 Dec, 11:00',
			events: [
				{ title: 'Fertilisation: 6 of 8', time: '29 Nov', datetime: '2026-11-29', tone: 'teal' }
			]
		}
	];

	let size = $state(38);
	let selected = $state(0);
	const patient = $derived(patients[selected]);
</script>

<div class="bg-surface h-80 w-[640px] max-w-full overflow-hidden rounded-xl shadow-sm">
	<Resizable.Root bind:size min={25} max={65} label="Resize the patient list" class="h-full">
		{#snippet start()}
			<div class="flex h-full flex-col">
				<div class="text-small flex h-8 shrink-0 items-center justify-between gap-2 px-3">
					<span class="text-ink font-medium">Patients</span>
					<!-- The bound share, to show the line moving a number the app can keep. -->
					<span class="text-ink-subtle tabular-nums">{Math.round(size)}%</span>
				</div>
				<ScrollArea.Root label="Patients" fade class="min-h-0 flex-1">
					<ul class="flex flex-col gap-px px-1.5 pb-1.5">
						{#each patients as p, i (p.name)}
							<li>
								<button
									type="button"
									aria-current={i === selected ? 'true' : undefined}
									onclick={() => (selected = i)}
									class="text-ink-muted hover:bg-hover hover:text-ink focus-visible:shadow-focus aria-[current=true]:bg-hover aria-[current=true]:text-ink transition-ink flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1.5 text-start outline-hidden"
								>
									<Avatar.Root name={p.name} />
									<span class="flex min-w-0 flex-1 flex-col">
										<span class="text-body truncate font-medium">{p.name}</span>
										<span class="text-small text-ink-subtle truncate">{p.meta}</span>
									</span>
								</button>
							</li>
						{/each}
					</ul>
				</ScrollArea.Root>
			</div>
		{/snippet}
		{#snippet end()}
			<ScrollArea.Root label={patient.name} fade class="h-full">
				<div class="flex flex-col gap-4 p-4">
					<div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
						<Avatar.Root name={patient.name} size="lg" />
						<div class="flex min-w-32 flex-1 flex-col">
							<span class="text-body text-ink truncate font-medium">{patient.name}</span>
							<span class="text-small text-ink-subtle truncate">{patient.cycle}</span>
						</div>
						<Badge.Root tone={patient.tone} class="shrink-0">{patient.stage}</Badge.Root>
					</div>
					<DescriptionList.Root class="[--dl-term:4.5rem]">
						<DescriptionList.Item>
							<DescriptionList.Term>Next</DescriptionList.Term>
							<DescriptionList.Details>{patient.next}</DescriptionList.Details>
						</DescriptionList.Item>
						<DescriptionList.Item>
							<DescriptionList.Term>Doctor</DescriptionList.Term>
							<DescriptionList.Details>{patient.doctor}</DescriptionList.Details>
						</DescriptionList.Item>
					</DescriptionList.Root>
					<Timeline.Root>
						{#each patient.events as event (event.title)}
							<Timeline.Item
								title={event.title}
								time={event.time}
								datetime={event.datetime}
								tone={event.tone}
							/>
						{/each}
					</Timeline.Root>
				</div>
			</ScrollArea.Root>
		{/snippet}
	</Resizable.Root>
</div>
