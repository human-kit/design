<script lang="ts">
	import * as Alert from '@registry/ui/alert';
	import * as Button from '@registry/ui/button';
</script>

<div class="flex w-full max-w-lg flex-col gap-3">
	<Alert.Root tone="warning" title="Consent form missing" onDismiss={() => {}}>
		The patient has not signed the consent for the frozen transfer.
		{#snippet actions()}
			<Button.Root size="sm" variant="outline">Send the form</Button.Root>
		{/snippet}
	</Alert.Root>
	<Alert.Root variant="tint" tone="info" title="Results arrive tomorrow" onDismiss={() => {}}>
		The lab sends the beta hCG by 10:00. The patient is notified.
		{#snippet actions()}
			<Button.Root size="sm" variant="outline">View order</Button.Root>
		{/snippet}
	</Alert.Root>
	<Alert.Root variant="bar" tone="danger" title="Billing blocked" onDismiss={() => {}}>
		The insurer rejected the authorization. Fix the policy number.
		{#snippet actions()}
			<Button.Root size="sm" variant="outline">Edit policy</Button.Root>
		{/snippet}
	</Alert.Root>
</div>
