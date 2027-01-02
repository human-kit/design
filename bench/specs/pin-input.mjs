import { rx, sv } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'type',
		target: { css: 'input:not([type="hidden"])' },
		text: '123',
		result: { text: '[data-bench-probe="code"]' }
	},
	hk: {
		imports: [ns('Field', 'field'), ns('PinInput', 'pin-input')],
		script: `let code = $state('');`,
		markup: `<Field.Root label="Verification code {tick}">
	{#snippet children(control)}
		<PinInput.Root {...control} otp split={3} bind:value={code} />
	{/snippet}
</Field.Root>
<p data-bench-probe="code">{code || 'empty'}</p>`
	},
	'shadcn-svelte': {
		imports: [sv('InputOTP', 'input-otp')],
		script: `let code = $state('');`,
		markup: `<label for={uid}>Verification code {tick}</label>
<InputOTP.Root maxlength={6} inputId={uid} bind:value={code}>
	{#snippet children({ cells })}
		<InputOTP.Group>
			{#each cells.slice(0, 3) as cell}
				<InputOTP.Slot {cell} />
			{/each}
		</InputOTP.Group>
		<InputOTP.Separator />
		<InputOTP.Group>
			{#each cells.slice(3, 6) as cell}
				<InputOTP.Slot {cell} />
			{/each}
		</InputOTP.Group>
	{/snippet}
</InputOTP.Root>
<p data-bench-probe="code">{code || 'empty'}</p>`,
		interaction: { type: 'type', target: { css: 'input' }, text: '123', result: { text: '[data-bench-probe="code"]' } }
	},
	'shadcn-react': {
		imports: [rx('InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot', 'input-otp')],
		hooks: `const [code, setCode] = useState('');`,
		markup: `<label htmlFor={uid}>Verification code {tick}</label>
<InputOTP id={uid} maxLength={6} value={code} onChange={setCode}>
	<InputOTPGroup>
		<InputOTPSlot index={0} />
		<InputOTPSlot index={1} />
		<InputOTPSlot index={2} />
	</InputOTPGroup>
	<InputOTPSeparator />
	<InputOTPGroup>
		<InputOTPSlot index={3} />
		<InputOTPSlot index={4} />
		<InputOTPSlot index={5} />
	</InputOTPGroup>
</InputOTP>
<p data-bench-probe="code">{code || 'empty'}</p>`,
		interaction: { type: 'type', target: { css: 'input' }, text: '123', result: { text: '[data-bench-probe="code"]' } }
	},
	mui: { na: 'MUI ships no one-time code input.' }
};
