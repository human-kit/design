<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as PinInput from '@registry/ui/pin-input';

	let code = $state('');
	let error = $state<string | undefined>();

	// Checked once, on the last character; a change clears the error so it does not shout while
	// the code is retyped.
	function verify(value: string) {
		error = value === '482913' ? undefined : 'The code does not match. Try 482913.';
	}
</script>

<Field.Root label="Verification code" {error}>
	{#snippet children(control)}
		<PinInput.Root
			{...control}
			otp
			split={3}
			bind:value={code}
			onChange={() => (error = undefined)}
			onComplete={verify}
		/>
	{/snippet}
</Field.Root>
