<script lang="ts">
	import * as Alert from '@registry/ui/alert';
	import * as Button from '@registry/ui/button';

	let sent = $state(false);
</script>

<!-- The live region is in the page before the message, so a screen reader hears it arrive. -->
<div class="flex w-full max-w-md flex-col items-start gap-3">
	<Button.Root variant="outline" onclick={() => (sent = true)} disabled={sent}
		>Send the results</Button.Root
	>
	<div role="status" class="w-full">
		{#if sent}
			<Alert.Root
				tone="success"
				variant="tint"
				title="Results sent"
				onDismiss={() => (sent = false)}
			>
				The patient gets them by email within a few minutes.
			</Alert.Root>
		{/if}
	</div>
</div>
