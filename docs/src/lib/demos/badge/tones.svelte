<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import { badgeTones } from '@registry/ui/badge';
</script>

<!-- A state says what it means once, in the app: map it to a tone, and every badge follows. -->
<div class="flex flex-wrap items-center gap-2">
	{#each badgeTones as tone (tone)}
		<Badge.Root {tone}>{tone}</Badge.Root>
	{/each}
</div>
