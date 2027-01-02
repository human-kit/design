import { m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: { type: 'none', reason: 'It shows the current step; it changes with it alone.' },
	hk: {
		imports: [ns('Stepper', 'stepper')],
		script: `const steps = [{ label: 'Stimulation' }, { label: 'Retrieval' }, { label: 'Fertilisation' }, { label: 'Transfer' }];`,
		markup: `<Stepper.Root {steps} current={(2 + tick) % 4} class="max-w-xl" />`
	},
	'shadcn-svelte': { na: 'shadcn ships no stepper.' },
	'shadcn-react': { na: 'shadcn ships no stepper.' },
	mui: {
		imports: [m('Step'), m('StepLabel'), m('Stepper')],
		module: `const steps = ['Stimulation', 'Retrieval', 'Fertilisation', 'Transfer'];`,
		markup: `<Stepper activeStep={(2 + tick) % 4} sx={{ maxWidth: 576 }}>
	{steps.map((label) => (
		<Step key={label}><StepLabel>{label}</StepLabel></Step>
	))}
</Stepper>`
	}
};
