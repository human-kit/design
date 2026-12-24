<script lang="ts">
	import * as Reasoning from '@registry/ui/reasoning';
	import type { ReasoningStepStatus } from '@registry/ui/reasoning';

	const endedAt = Date.UTC(2026, 11, 18, 9, 4, 6);
	const startedAt = endedAt - 6_000;

	let status = $state<ReasoningStepStatus>('error');
	let tries = $state(1);

	// The retry runs the call again: this time the registry answers.
	function retry() {
		status = 'running';
		tries += 1;
		setTimeout(() => (status = 'done'), 1500);
	}
</script>

<Reasoning.Root class="w-full max-w-md" defaultOpen>
	<Reasoning.Trigger {startedAt} {endedAt} />
	<Reasoning.Content>
		<p>To check the license I need the national registry of health professionals (REFEPS).</p>
		<Reasoning.Steps aria-label="Steps">
			<Reasoning.Step kind="search" label="Finding Dra. Paula Benítez" duration={900}>
				<Reasoning.StepTrigger />
			</Reasoning.Step>
			<Reasoning.Step
				kind="tool"
				{status}
				label="Querying the REFEPS registry"
				duration={4800}
				onRetry={retry}
			>
				<Reasoning.StepTrigger />
				<Reasoning.StepRetry />
				<Reasoning.StepContent>
					<Reasoning.StepInput value={'{ "registry": "refeps", "license": "MN 128.442" }'} />
					{#if status === 'error'}
						<p class="text-danger-ink">The registry did not answer in 4 seconds (try {tries}).</p>
					{:else if status === 'done'}
						<Reasoning.StepOutput value={'{ "license": "MN 128.442", "active": true }'} />
					{/if}
				</Reasoning.StepContent>
			</Reasoning.Step>
		</Reasoning.Steps>
	</Reasoning.Content>
</Reasoning.Root>
