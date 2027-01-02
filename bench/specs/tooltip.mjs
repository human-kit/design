import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'hover',
		target: { role: 'button', name: 'Print' },
		exact: false,
		result: { visible: '[role="tooltip"], [data-slot="tooltip-content"]' },
		delayMs: 600
	},
	hk: {
		imports: [ns('Button', 'button'), ns('Tooltip', 'tooltip')],
		script: `let printButton = $state<HTMLButtonElement | null>(null);`,
		markup: `<Button.Root variant="outline" bind:element={printButton}>Print {tick}</Button.Root>
<Tooltip.Root anchor={printButton} text="Print the prescription" />`
	},
	'shadcn-svelte': {
		imports: ["import * as Tooltip from '#lib/components/ui/tooltip/index.js';", "import { buttonVariants } from '#lib/components/ui/button/index.js';"],
		markup: `<Tooltip.Provider>
	<Tooltip.Root>
		<Tooltip.Trigger class={buttonVariants({ variant: 'outline' })}>Print {tick}</Tooltip.Trigger>
		<Tooltip.Content><p>Print the prescription</p></Tooltip.Content>
	</Tooltip.Root>
</Tooltip.Provider>`
	},
	'shadcn-react': {
		imports: ["import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';", "import { Button } from '@/components/ui/button';"],
		markup: `<TooltipProvider>
	<Tooltip>
		<TooltipTrigger asChild>
			<Button variant="outline">Print {tick}</Button>
		</TooltipTrigger>
		<TooltipContent><p>Print the prescription</p></TooltipContent>
	</Tooltip>
</TooltipProvider>`
	},
	'mui': {
		imports: ["import Button from '@mui/material/Button';", "import Tooltip from '@mui/material/Tooltip';"],
		markup: `<Tooltip title="Print the prescription">
	<Button variant="outlined">Print {tick}</Button>
</Tooltip>`
	}
};
