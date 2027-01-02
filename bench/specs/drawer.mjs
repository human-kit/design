import { rx, sv, svn, m } from './_compare.mjs';
import { named, ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Open patient' },
		exact: false,
		result: { visible: '[role="dialog"]' }
	},
	hk: {
		imports: [named('buttonVariants', 'button'), ns('Drawer', 'drawer')],
		markup: `<Drawer.Root side="right">
	<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Open patient {tick}</Drawer.Trigger>
	<Drawer.Content side="right">
		<Drawer.Header>
			<Drawer.Title>Laura Gómez</Drawer.Title>
			<Drawer.Description>34 years · ID 1 020 455 781</Drawer.Description>
		</Drawer.Header>
		<Drawer.Body>
			<p>Follow-up, 12 November, Dr. Ramírez.</p>
			<p>Lab results, 28 October, Dr. Ramírez.</p>
		</Drawer.Body>
		<Drawer.Footer>
			<Drawer.Close class={buttonVariants({ variant: 'outline' })}>Close</Drawer.Close>
			<Drawer.Close class={buttonVariants({})}>Book a visit</Drawer.Close>
		</Drawer.Footer>
	</Drawer.Content>
</Drawer.Root>`
	},
	'shadcn-svelte': {
		imports: [sv('Sheet', 'sheet'), svn('Button, buttonVariants', 'button')],
		markup: `<Sheet.Root>
	<Sheet.Trigger class={buttonVariants({ variant: 'outline' })}>Open patient {tick}</Sheet.Trigger>
	<Sheet.Content side="right">
		<Sheet.Header>
			<Sheet.Title>Laura Gómez</Sheet.Title>
			<Sheet.Description>34 years · ID 1 020 455 781</Sheet.Description>
		</Sheet.Header>
		<div class="px-4">
			<p>Follow-up, 12 November, Dr. Ramírez.</p>
			<p>Lab results, 28 October, Dr. Ramírez.</p>
		</div>
		<Sheet.Footer>
			<Button>Book a visit</Button>
			<Sheet.Close class={buttonVariants({ variant: 'outline' })}>Close</Sheet.Close>
		</Sheet.Footer>
	</Sheet.Content>
</Sheet.Root>`
	},
	'shadcn-react': {
		imports: [rx('Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger', 'sheet'), rx('Button', 'button')],
		markup: `<Sheet>
	<SheetTrigger asChild>
		<Button variant="outline">Open patient {tick}</Button>
	</SheetTrigger>
	<SheetContent side="right">
		<SheetHeader>
			<SheetTitle>Laura Gómez</SheetTitle>
			<SheetDescription>34 years · ID 1 020 455 781</SheetDescription>
		</SheetHeader>
		<div className="px-4">
			<p>Follow-up, 12 November, Dr. Ramírez.</p>
			<p>Lab results, 28 October, Dr. Ramírez.</p>
		</div>
		<SheetFooter>
			<Button>Book a visit</Button>
			<SheetClose asChild>
				<Button variant="outline">Close</Button>
			</SheetClose>
		</SheetFooter>
	</SheetContent>
</Sheet>`
	},
	mui: {
		imports: [m('Button'), m('Drawer'), m('Typography')],
		hooks: `const [open, setOpen] = useState(false);`,
		markup: `<>
	<Button variant="outlined" onClick={() => setOpen(true)}>Open patient {tick}</Button>
	<Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { 'aria-labelledby': \`\${uid}-title\` } }}>
		<div style={{ width: 384, padding: 16 }}>
			<Typography id={\`\${uid}-title\`} variant="h6">Laura Gómez</Typography>
			<Typography>34 years · ID 1 020 455 781</Typography>
			<p>Follow-up, 12 November, Dr. Ramírez.</p>
			<p>Lab results, 28 October, Dr. Ramírez.</p>
			<Button variant="contained">Book a visit</Button>
			<Button onClick={() => setOpen(false)}>Close</Button>
		</div>
	</Drawer>
</>`
	}
};
