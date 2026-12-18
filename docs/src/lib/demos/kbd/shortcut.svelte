<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Kbd from '@registry/ui/kbd';
	import Search from '@lucide/svelte/icons/search';
</script>

<!-- `aria-keyshortcuts` tells a screen reader what the chips only show. -->
<Button.Root
	variant="outline"
	icon={Search}
	aria-keyshortcuts="Control+K"
	class="w-56 justify-start"
>
	<span class="flex-1 text-start">Find a patient</span>
	<Kbd.Root variant="filled" keys={['Ctrl', 'K']} />
</Button.Root>
