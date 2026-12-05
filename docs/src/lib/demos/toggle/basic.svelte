<script lang="ts">
	import * as Toggle from '@registry/ui/toggle';
	import Bold from '@lucide/svelte/icons/bold';
	import Star from '@lucide/svelte/icons/star';
</script>

<div class="flex items-center gap-2">
	<Toggle.Root size="icon" aria-label="Bold"><Bold /></Toggle.Root>
	<Toggle.Root variant="outline" defaultSelected><Star />Favourite</Toggle.Root>
</div>
