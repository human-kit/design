<script lang="ts">
	import * as Reasoning from '@registry/ui/reasoning';

	// A run that ended before the page loaded: its start and end come with the message.
	const endedAt = Date.UTC(2026, 11, 18, 13, 30, 12);
	const startedAt = endedAt - 12_000;
</script>

<Reasoning.Root class="w-full max-w-md">
	<Reasoning.Trigger {startedAt} {endedAt} />
	<Reasoning.Content>
		<p>
			The patient asks to move her appointment at the Hospital Italiano from Thursday to next week.
			Dr. Ramírez sees patients on Mondays and Wednesdays, so I checked both days.
		</p>
		<Reasoning.Steps aria-label="Steps">
			<Reasoning.Step kind="search" label="Searching Dr. Ramírez's agenda" duration={2400}>
				<Reasoning.StepTrigger />
				<Reasoning.StepContent>
					<p>Two free slots next week: Monday at 9:30 and Wednesday at 16:00.</p>
				</Reasoning.StepContent>
			</Reasoning.Step>
			<Reasoning.Step kind="tool" label="Moving the appointment" duration={1100}>
				<Reasoning.StepTrigger />
				<Reasoning.StepContent>
					<Reasoning.StepInput
						value={'{\n  "appointment": "TUR-20931",\n  "to": "2026-12-21T09:30-03:00"\n}'}
					/>
					<Reasoning.StepOutput value={'{ "status": "moved", "sms": "sent" }'} />
				</Reasoning.StepContent>
			</Reasoning.Step>
		</Reasoning.Steps>
		<p>Monday at 9:30 is the earliest. The patient gets the new time by SMS.</p>
	</Reasoning.Content>
</Reasoning.Root>
