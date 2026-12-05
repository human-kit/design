<script lang="ts">
	import * as Button from '@registry/ui/button';

	let pending = $state(false);

	function save() {
		pending = true;
		setTimeout(() => (pending = false), 2000);
	}
</script>

<Button.Root {pending} onclick={save}>Save changes</Button.Root>
