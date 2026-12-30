<script lang="ts">
	import * as TagsInput from '@registry/ui/tags-input';
	import * as Avatar from '@registry/ui/avatar';

	let to = $state(['Lucía Fernández', 'Martín Sosa']);
</script>

<TagsInput.Root
	class="w-80 max-w-full"
	aria-label="To"
	placeholder="Doctor's name"
	editable
	clearable
	bind:value={to}
>
	{#snippet tag({ value })}
		<Avatar.Root name={value} size="sm" class="rounded-full" decorative />{value}
	{/snippet}
</TagsInput.Root>
