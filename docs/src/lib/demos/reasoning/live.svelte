<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import * as Reasoning from '@registry/ui/reasoning';
	import type { ReasoningSource, ReasoningStepStatus } from '@registry/ui/reasoning';
	import * as Button from '@registry/ui/button';

	type Step = {
		id: string;
		kind: string;
		label: string;
		status: ReasoningStepStatus;
		startedAt?: number;
		endedAt?: number;
		input?: string;
		output?: string;
		sources?: ReasoningSource[];
	};

	const INTRO =
		'The question is about the guards of the Hospital de Clínicas José de San Martín this week. The schedule is published by the Department of Internal Medicine as a PDF each month, so I will look for December first, then check which night guards still have a free slot.';
	const OUTRO =
		"Tuesday's night guard has one free slot, with Dra. Lucía Fernández on call, and so does Friday's, with Dr. Martín Sosa. Saturday is full. The slots close 48 hours before each guard.";

	const SOURCES: ReasoningSource[] = [
		{
			title: 'Guardias de Clínica Médica, diciembre 2026',
			url: 'https://www.hospitaldeclinicas.uba.ar/guardias/diciembre-2026'
		},
		{
			title: 'Hospital de Clínicas José de San Martín',
			url: 'https://www.hospitaldeclinicas.uba.ar/'
		},
		{
			title: 'Residencias y guardias en la Ciudad',
			url: 'https://buenosaires.gob.ar/salud/residencias'
		}
	];

	// What the agent does, in order: each step starts when the one before it ends.
	const SCRIPT: (Omit<Step, 'status'> & { takes: number })[] = [
		{ id: 'plan', kind: 'thinking', label: 'Reading the question', takes: 900 },
		{
			id: 'search',
			kind: 'search',
			label: 'Searching the Hospital de Clínicas guard schedule',
			takes: 2200,
			sources: SOURCES
		},
		{ id: 'read', kind: 'read', label: 'Reading guardias-diciembre-2026.pdf', takes: 1600 },
		{
			id: 'slots',
			kind: 'tool',
			label: 'Checking the free slots',
			takes: 1400,
			input: JSON.stringify(
				{ service: 'clinica-medica', week: '2026-W51', shift: 'night' },
				null,
				2
			),
			output: JSON.stringify(
				[
					{ day: 'Tuesday 15', onCall: 'Dra. Lucía Fernández', free: 1 },
					{ day: 'Friday 18', onCall: 'Dr. Martín Sosa', free: 1 },
					{ day: 'Saturday 19', onCall: 'Dr. Pablo Giménez', free: 0 }
				],
				null,
				2
			)
		}
	];

	let streaming = $state(true);
	// Each question gets its own answer, as a new message would: a fresh Reasoning per run.
	let round = $state(0);
	let intro = $state('');
	let outro = $state('');
	let steps = $state<Step[]>([]);
	let timers: ReturnType<typeof setTimeout>[] = [];

	const wait = (ms: number) => new Promise<void>((resolve) => timers.push(setTimeout(resolve, ms)));

	/** Pushes the words of a text one small group at a time, as a model streams them. */
	async function stream(text: string, write: (value: string) => void) {
		const words = text.split(' ');
		for (let i = 1; i <= words.length; i += 2) {
			write(words.slice(0, i + 1).join(' '));
			await wait(70);
		}
	}

	async function run() {
		for (const timer of timers) clearTimeout(timer);
		timers = [];
		if (!streaming) round += 1;
		streaming = true;
		intro = '';
		outro = '';
		steps = [];
		await stream(INTRO, (value) => (intro = value));
		for (const { takes, ...step } of SCRIPT) {
			steps.push({ ...step, status: 'running', startedAt: Date.now() });
			await wait(takes);
			const current = steps.find((item) => item.id === step.id);
			if (current) {
				current.status = 'done';
				current.endedAt = Date.now();
			}
		}
		await stream(OUTRO, (value) => (outro = value));
		streaming = false;
	}

	onMount(() => void run());
	onDestroy(() => timers.forEach(clearTimeout));
</script>

<div class="flex w-full max-w-md flex-col gap-3">
	<!-- Opens as the run starts and closes a second after it ends, unless the reader has opened or
	     closed it meanwhile: then it stays as they left it. -->
	{#key round}
		<Reasoning.Root {streaming} autoOpen autoCollapse>
			<Reasoning.Trigger />
			<Reasoning.Content maxHeight="11rem">
				<p>{intro}</p>
				{#if steps.length}
					<Reasoning.Steps aria-label="Steps">
						{#each steps as step (step.id)}
							<Reasoning.Step
								kind={step.kind}
								status={step.status}
								label={step.label}
								startedAt={step.startedAt}
								endedAt={step.endedAt}
							>
								<Reasoning.StepTrigger />
								<Reasoning.StepContent>
									{#if step.sources}
										<Reasoning.Sources sources={step.sources} />
									{:else if step.input}
										<Reasoning.StepInput value={step.input} />
										{#if step.output}<Reasoning.StepOutput value={step.output} />{/if}
									{:else}
										<p>Took the December PDF, 14 pages, and kept the Clínica Médica table.</p>
									{/if}
								</Reasoning.StepContent>
							</Reasoning.Step>
						{/each}
					</Reasoning.Steps>
				{/if}
				{#if outro}<p>{outro}</p>{/if}
				<Reasoning.JumpToLatest />
			</Reasoning.Content>
		</Reasoning.Root>
	{/key}
	<Button.Root
		size="sm"
		variant="outline"
		class="self-start"
		disabled={streaming}
		onclick={() => void run()}
	>
		Ask again
	</Button.Root>
</div>
