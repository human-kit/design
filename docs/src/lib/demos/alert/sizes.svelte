<script lang="ts">
	import * as Alert from '@registry/ui/alert';
	import * as Button from '@registry/ui/button';
</script>

<!-- The small and the default alert take small buttons; the large one the default ones. -->
<div class="flex w-full max-w-lg flex-col gap-3">
	<Alert.Root size="sm" tone="success" title="Consent signed" onDismiss={() => {}}>
		Ana Ruiz signed it at 09:41.
		{#snippet actions()}
			<Button.Root size="sm" variant="outline">Open PDF</Button.Root>
		{/snippet}
	</Alert.Root>
	<Alert.Root tone="success" title="Consent signed" onDismiss={() => {}}>
		Ana Ruiz signed the frozen transfer consent at 09:41.
		{#snippet actions()}
			<Button.Root size="sm" variant="outline">Open PDF</Button.Root>
		{/snippet}
	</Alert.Root>
	<Alert.Root size="lg" tone="success" title="Consent signed" onDismiss={() => {}}>
		Ana Ruiz signed the frozen transfer consent at 09:41.
		{#snippet actions()}
			<Button.Root variant="outline">Open PDF</Button.Root>
		{/snippet}
	</Alert.Root>
</div>
