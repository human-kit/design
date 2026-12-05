<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
</script>

<Field.Root label="Currency" description="Set by the company." disabled class="w-64">
	{#snippet children(control)}
		<Input.Root {...control} value="COP" />
	{/snippet}
</Field.Root>
