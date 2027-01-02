import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { css: 'button' },
		result: { visible: '[data-bench-probe="reasoning"]' }
	},
	hk: {
		imports: [ns('Reasoning', 'reasoning')],
		script: `const endedAt = Date.UTC(2026, 5, 18, 13, 30, 12);
const startedAt = endedAt - 12_000;`,
		markup: `<Reasoning.Root class="w-full max-w-md">
	<Reasoning.Trigger {startedAt} {endedAt} />
	<Reasoning.Content>
		<p data-bench-probe="reasoning">The patient asks to move her appointment {tick} to next week.</p>
		<Reasoning.Steps aria-label="Steps">
			<Reasoning.Step kind="search" label="Searching the agenda" duration={2400}>
				<Reasoning.StepTrigger />
				<Reasoning.StepContent>
					<p>Two free slots next week.</p>
				</Reasoning.StepContent>
			</Reasoning.Step>
			<Reasoning.Step kind="tool" label="Moving the appointment" duration={1100}>
				<Reasoning.StepTrigger />
				<Reasoning.StepContent>
					<Reasoning.StepInput value={'{ "appointment": "TUR-20931" }'} />
					<Reasoning.StepOutput value={'{ "status": "moved" }'} />
				</Reasoning.StepContent>
			</Reasoning.Step>
		</Reasoning.Steps>
	</Reasoning.Content>
</Reasoning.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};
