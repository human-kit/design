import { named, ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Delete project' },
		result: { visible: '[role="dialog"], [role="alertdialog"]' }
	},
	hk: {
		imports: [named('buttonVariants', 'button'), ns('Dialog', 'dialog')],
		markup: `<Dialog.Root>
	<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Delete project</Dialog.Trigger>
	<Dialog.Content size="sm">
		<Dialog.Header>
			<Dialog.Title>Delete the project {tick}?</Dialog.Title>
			<Dialog.Description>This removes the project and all of its data.</Dialog.Description>
		</Dialog.Header>
		<Dialog.Footer>
			<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
			<Dialog.Close class={buttonVariants({ intent: 'danger' })}>Delete</Dialog.Close>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>`
	},
	'shadcn-svelte': {
		imports: ["import * as Dialog from '#lib/components/ui/dialog/index.js';", "import { Button, buttonVariants } from '#lib/components/ui/button/index.js';"],
		markup: `<Dialog.Root>
	<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Delete project</Dialog.Trigger>
	<Dialog.Content class="sm:max-w-sm">
		<Dialog.Header>
			<Dialog.Title>Delete the project {tick}?</Dialog.Title>
			<Dialog.Description>This removes the project and all of its data.</Dialog.Description>
		</Dialog.Header>
		<Dialog.Footer>
			<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
			<Button variant="destructive">Delete</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>`
	},
	'shadcn-react': {
		imports: ["import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';", "import { Button } from '@/components/ui/button';"],
		markup: `<Dialog>
	<DialogTrigger asChild>
		<Button variant="outline">Delete project</Button>
	</DialogTrigger>
	<DialogContent className="sm:max-w-sm">
		<DialogHeader>
			<DialogTitle>Delete the project {tick}?</DialogTitle>
			<DialogDescription>This removes the project and all of its data.</DialogDescription>
		</DialogHeader>
		<DialogFooter>
			<DialogClose asChild>
				<Button variant="outline">Cancel</Button>
			</DialogClose>
			<Button variant="destructive">Delete</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>`
	},
	'mui': {
		imports: ["import Button from '@mui/material/Button';", "import Dialog from '@mui/material/Dialog';", "import DialogActions from '@mui/material/DialogActions';", "import DialogContent from '@mui/material/DialogContent';", "import DialogContentText from '@mui/material/DialogContentText';", "import DialogTitle from '@mui/material/DialogTitle';"],
		hooks: `const [dialogOpen, setDialogOpen] = useState(false);`,
		markup: `<>
	<Button variant="outlined" onClick={() => setDialogOpen(true)}>Delete project</Button>
	<Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} aria-labelledby={\`\${uid}-dialog-title\`} aria-describedby={\`\${uid}-dialog-text\`}>
		<DialogTitle id={\`\${uid}-dialog-title\`}>Delete the project {tick}?</DialogTitle>
		<DialogContent>
			<DialogContentText id={\`\${uid}-dialog-text\`}>This removes the project and all of its data.</DialogContentText>
		</DialogContent>
		<DialogActions>
			<Button onClick={() => setDialogOpen(false)}>Cancel</Button>
			<Button color="error" onClick={() => setDialogOpen(false)}>Delete</Button>
		</DialogActions>
	</Dialog>
</>`
	}
};
