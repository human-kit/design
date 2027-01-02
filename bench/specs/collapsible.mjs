import { rx, sv, svn, m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Previous cycles' },
		exact: false,
		result: { visible: '[data-bench-probe="collapsible"]' }
	},
	hk: {
		imports: [ns('Collapsible', 'collapsible')],
		markup: `<Collapsible.Root class="w-80">
	<Collapsible.Trigger>Previous cycles</Collapsible.Trigger>
	<Collapsible.Panel>
		<span data-bench-probe="collapsible">Two stimulation cycles, one transfer. Cycle {tick}.</span>
	</Collapsible.Panel>
</Collapsible.Root>`
	},
	'shadcn-svelte': {
		imports: [sv('Collapsible', 'collapsible'), svn('buttonVariants', 'button')],
		markup: `<Collapsible.Root class="w-80">
	<Collapsible.Trigger class={buttonVariants({ variant: 'ghost' })}>Previous cycles</Collapsible.Trigger>
	<Collapsible.Content>
		<span data-bench-probe="collapsible">Two stimulation cycles, one transfer. Cycle {tick}.</span>
	</Collapsible.Content>
</Collapsible.Root>`
	},
	'shadcn-react': {
		imports: [rx('Collapsible, CollapsibleContent, CollapsibleTrigger', 'collapsible'), rx('Button', 'button')],
		markup: `<Collapsible className="w-80">
	<CollapsibleTrigger asChild>
		<Button variant="ghost">Previous cycles</Button>
	</CollapsibleTrigger>
	<CollapsibleContent>
		<span data-bench-probe="collapsible">Two stimulation cycles, one transfer. Cycle {tick}.</span>
	</CollapsibleContent>
</Collapsible>`
	},
	mui: {
		imports: [m('Accordion'), m('AccordionDetails'), m('AccordionSummary')],
		markup: `<div style={{ width: 320 }}>
	<Accordion>
		<AccordionSummary aria-controls={\`\${uid}-panel\`} id={\`\${uid}-header\`}>Previous cycles</AccordionSummary>
		<AccordionDetails><span data-bench-probe="collapsible">Two stimulation cycles, one transfer. Cycle {tick}.</span></AccordionDetails>
	</Accordion>
</div>`
	}
};
