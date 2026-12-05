<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as PinInput from '@registry/ui/pin-input';

	let code = $state('');
</script>

<Field.Root
	label="Verification code"
	description="We sent it by text to the number ending in 4417."
>
	{#snippet children(control)}
		<PinInput.Root {...control} otp split={3} bind:value={code} />
	{/snippet}
</Field.Root>
