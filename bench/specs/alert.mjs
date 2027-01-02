import { ns } from './_hk.mjs';

export default {
	interaction: { type: 'none', reason: 'A static message.' },
	hk: {
		imports: [ns('Alert', 'alert')],
		markup: `<Alert.Root tone="warning" title="Consent form missing {tick}" class="max-w-md">
	The patient has not signed the consent. It is needed before the procedure.
</Alert.Root>`
	},
	'shadcn-svelte': {
		imports: ["import * as Alert from '#lib/components/ui/alert/index.js';"],
		markup: `<Alert.Root class="max-w-md">
	<Alert.Title>Consent form missing {tick}</Alert.Title>
	<Alert.Description>The patient has not signed the consent. It is needed before the procedure.</Alert.Description>
</Alert.Root>`
	},
	'shadcn-react': {
		imports: ["import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';"],
		markup: `<Alert className="max-w-md">
	<AlertTitle>Consent form missing {tick}</AlertTitle>
	<AlertDescription>The patient has not signed the consent. It is needed before the procedure.</AlertDescription>
</Alert>`
	},
	'mui': {
		imports: ["import Alert from '@mui/material/Alert';", "import AlertTitle from '@mui/material/AlertTitle';"],
		markup: `<Alert severity="warning" sx={{ maxWidth: 448 }}>
	<AlertTitle>Consent form missing {tick}</AlertTitle>
	The patient has not signed the consent. It is needed before the procedure.
</Alert>`
	}
};
