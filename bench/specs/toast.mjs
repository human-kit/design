import { rx, svn, m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 5,
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Book' },
		exact: false,
		result: { visible: '[data-bench-probe="toast"]' }
	},
	hk: {
		imports: [ns('Button', 'button'), ns('Toast', 'toast')],
		script: `let manager = $state<{ add: (toast: Record<string, unknown>) => void }>();`,
		markup: `<Toast.Provider bind:manager closeLabel="Close">
	<Button.Root
		variant="outline"
		onclick={() => manager?.add({ type: 'success', title: 'Appointment booked', description: 'Thursday 14 at 9:30.' })}
		>Book {tick}</Button.Root
	>
</Toast.Provider>`,
		interaction: {
			type: 'click',
			target: { role: 'button', name: 'Book' },
			exact: false,
			result: { visible: '[role="dialog"], [role="alertdialog"]' }
		}
	},
	'shadcn-svelte': {
		imports: [svn('Toaster', 'sonner'), svn('Button', 'button'), `import { toast } from 'svelte-sonner';`],
		markup: `<Button variant="outline" onclick={() => toast.success('Appointment booked', { description: 'Thursday 14 at 9:30.' })}>Book {tick}</Button>
<Toaster />`,
		interaction: { type: 'click', target: { role: 'button', name: 'Book' }, exact: false, result: { visible: '[data-sonner-toast]' } }
	},
	'shadcn-react': {
		imports: [rx('Toaster', 'sonner'), rx('Button', 'button'), `import { toast } from 'sonner';`],
		markup: `<Button variant="outline" onClick={() => toast.success('Appointment booked', { description: 'Thursday 14 at 9:30.' })}>Book {tick}</Button>
<Toaster />`,
		interaction: { type: 'click', target: { role: 'button', name: 'Book' }, exact: false, result: { visible: '[data-sonner-toast]' } }
	},
	mui: {
		imports: [m('Button'), m('Snackbar')],
		hooks: `const [open, setOpen] = useState(false);`,
		markup: `<>
	<Button variant="outlined" onClick={() => setOpen(true)}>Book {tick}</Button>
	<Snackbar open={open} autoHideDuration={5000} onClose={() => setOpen(false)} message="Appointment booked" />
</>`,
		interaction: { type: 'click', target: { role: 'button', name: 'Book' }, exact: false, result: { visible: '[role="alert"]' } }
	}
};
