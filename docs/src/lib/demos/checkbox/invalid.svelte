<script lang="ts">
	import * as Checkbox from '@registry/ui/checkbox';

	let accepted = $state(false);
</script>

<Checkbox.Root
	label="I accept the terms of the treatment"
	description={accepted ? undefined : 'Accept the terms to go on.'}
	invalid={!accepted}
	required
	bind:checked={accepted}
/>
