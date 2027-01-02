import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Adjust dose' },
		exact: false,
		result: { visible: '[data-bench-probe="popover"]' }
	},
	hk: {
		imports: [ns('Popover', 'popover')],
		markup: `<Popover.Root>
	<Popover.Trigger>Adjust dose {tick}</Popover.Trigger>
	<Popover.Content>
		<Popover.Header>
			<Popover.Title>Daily dose</Popover.Title>
			<Popover.Description><span data-bench-probe="popover">From tomorrow on, for the rest of the cycle.</span></Popover.Description>
		</Popover.Header>
	</Popover.Content>
</Popover.Root>`
	},
	'shadcn-svelte': {
		imports: ["import * as Popover from '#lib/components/ui/popover/index.js';", "import { buttonVariants } from '#lib/components/ui/button/index.js';"],
		markup: `<Popover.Root>
	<Popover.Trigger class={buttonVariants({ variant: 'outline' })}>Adjust dose {tick}</Popover.Trigger>
	<Popover.Content>
		<Popover.Header>
			<Popover.Title>Daily dose</Popover.Title>
			<Popover.Description><span data-bench-probe="popover">From tomorrow on, for the rest of the cycle.</span></Popover.Description>
		</Popover.Header>
	</Popover.Content>
</Popover.Root>`
	},
	'shadcn-react': {
		imports: ["import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';", "import { Button } from '@/components/ui/button';"],
		markup: `<Popover>
	<PopoverTrigger asChild>
		<Button variant="outline">Adjust dose {tick}</Button>
	</PopoverTrigger>
	<PopoverContent>
		<PopoverHeader>
			<PopoverTitle>Daily dose</PopoverTitle>
			<PopoverDescription><span data-bench-probe="popover">From tomorrow on, for the rest of the cycle.</span></PopoverDescription>
		</PopoverHeader>
	</PopoverContent>
</Popover>`
	},
	'mui': {
		imports: ["import Button from '@mui/material/Button';", "import Popover from '@mui/material/Popover';", "import Typography from '@mui/material/Typography';"],
		hooks: `const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);`,
		markup: `<>
	<Button variant="outlined" onClick={(event) => setPopoverAnchor(event.currentTarget)}>Adjust dose {tick}</Button>
	<Popover
		open={Boolean(popoverAnchor)}
		anchorEl={popoverAnchor}
		onClose={() => setPopoverAnchor(null)}
		anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
	>
		<Typography sx={{ p: 2 }} component="div">
			<strong>Daily dose</strong>
			<br />
			<span data-bench-probe="popover">From tomorrow on, for the rest of the cycle.</span>
		</Typography>
	</Popover>
</>`
	}
};
