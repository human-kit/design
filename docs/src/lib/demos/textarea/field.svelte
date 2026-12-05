<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as Textarea from '@registry/ui/textarea';

	let reason = $state('');
</script>

<Field.Root
	label="Reason for the cancellation"
	required
	error={reason.trim() ? undefined : 'Write why the appointment is cancelled.'}
	class="w-96"
>
	{#snippet children(control)}
		<Textarea.Root {...control} bind:value={reason} />
	{/snippet}
</Field.Root>
