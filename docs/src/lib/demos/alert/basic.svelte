<script lang="ts">
	import * as Alert from '@registry/ui/alert';
	import * as Button from '@registry/ui/button';

	let shown = $state(true);
</script>

{#if shown}
	<Alert.Root
		tone="warning"
		title="Consent form missing"
		onDismiss={() => (shown = false)}
		class="max-w-md"
	>
		The patient has not signed the consent for the frozen transfer. It is needed before the
		procedure.
		{#snippet actions()}
			<Button.Root size="sm" variant="outline">Send the form</Button.Root>
		{/snippet}
	</Alert.Root>
{/if}
