<script lang="ts">
	import Printer from '@lucide/svelte/icons/printer';
	import * as Button from '@registry/ui/button';
	import * as Tooltip from '@registry/ui/tooltip';

	let print = $state<HTMLButtonElement | null>(null);
</script>

<Button.Root variant="outline" size="icon" aria-label="Print" bind:element={print}>
	<Printer />
</Button.Root>
<Tooltip.Root anchor={print} text="Print the prescription" />
