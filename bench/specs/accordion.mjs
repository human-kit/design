import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Retrieval' },
		result: { visible: '[data-bench-probe="retrieval"]' }
	},
	hk: {
		imports: [ns('Accordion', 'accordion')],
		markup: `<Accordion.Root value={['stimulation']} class="w-full max-w-md">
	<Accordion.Item value="stimulation">
		<Accordion.Trigger>Stimulation</Accordion.Trigger>
		<Accordion.Panel>Ten days of daily injections, visit {tick}.</Accordion.Panel>
	</Accordion.Item>
	<Accordion.Item value="retrieval">
		<Accordion.Trigger>Retrieval</Accordion.Trigger>
		<Accordion.Panel><span data-bench-probe="retrieval">A short procedure under sedation.</span></Accordion.Panel>
	</Accordion.Item>
	<Accordion.Item value="transfer">
		<Accordion.Trigger>Transfer</Accordion.Trigger>
		<Accordion.Panel>Scheduled once the embryos are ready.</Accordion.Panel>
	</Accordion.Item>
</Accordion.Root>`
	},
	'shadcn-svelte': {
		imports: ["import * as Accordion from '#lib/components/ui/accordion/index.js';"],
		markup: `<Accordion.Root type="single" value="stimulation" class="w-full max-w-md">
	<Accordion.Item value="stimulation">
		<Accordion.Trigger>Stimulation</Accordion.Trigger>
		<Accordion.Content>Ten days of daily injections, visit {tick}.</Accordion.Content>
	</Accordion.Item>
	<Accordion.Item value="retrieval">
		<Accordion.Trigger>Retrieval</Accordion.Trigger>
		<Accordion.Content><span data-bench-probe="retrieval">A short procedure under sedation.</span></Accordion.Content>
	</Accordion.Item>
	<Accordion.Item value="transfer">
		<Accordion.Trigger>Transfer</Accordion.Trigger>
		<Accordion.Content>Scheduled once the embryos are ready.</Accordion.Content>
	</Accordion.Item>
</Accordion.Root>`
	},
	'shadcn-react': {
		imports: ["import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';"],
		markup: `<Accordion type="single" collapsible defaultValue="stimulation" className="w-full max-w-md">
	<AccordionItem value="stimulation">
		<AccordionTrigger>Stimulation</AccordionTrigger>
		<AccordionContent>Ten days of daily injections, visit {tick}.</AccordionContent>
	</AccordionItem>
	<AccordionItem value="retrieval">
		<AccordionTrigger>Retrieval</AccordionTrigger>
		<AccordionContent><span data-bench-probe="retrieval">A short procedure under sedation.</span></AccordionContent>
	</AccordionItem>
	<AccordionItem value="transfer">
		<AccordionTrigger>Transfer</AccordionTrigger>
		<AccordionContent>Scheduled once the embryos are ready.</AccordionContent>
	</AccordionItem>
</Accordion>`
	},
	'mui': {
		imports: ["import Accordion from '@mui/material/Accordion';", "import AccordionDetails from '@mui/material/AccordionDetails';", "import AccordionSummary from '@mui/material/AccordionSummary';", "import ExpandMoreIcon from '@mui/icons-material/ExpandMore';"],
		markup: `<div style={{ width: '100%', maxWidth: 448 }}>
	<Accordion defaultExpanded>
		<AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={\`\${uid}-acc-1\`} id={\`\${uid}-acc-1-header\`}>Stimulation</AccordionSummary>
		<AccordionDetails>Ten days of daily injections, visit {tick}.</AccordionDetails>
	</Accordion>
	<Accordion>
		<AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={\`\${uid}-acc-2\`} id={\`\${uid}-acc-2-header\`}>Retrieval</AccordionSummary>
		<AccordionDetails><span data-bench-probe="retrieval">A short procedure under sedation.</span></AccordionDetails>
	</Accordion>
	<Accordion>
		<AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={\`\${uid}-acc-3\`} id={\`\${uid}-acc-3-header\`}>Transfer</AccordionSummary>
		<AccordionDetails>Scheduled once the embryos are ready.</AccordionDetails>
	</Accordion>
</div>`
	}
};
