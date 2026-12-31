<script lang="ts">
	import { Composer as ComposerPrimitive } from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';

	let props: ComponentProps<typeof ComposerPrimitive.Mention> = $props();
</script>

<!--
	Links the text to the nearest `Mention.Root`: a trigger opens its popup at the caret and a
	pick puts a chip in the text. The chip is the Mention's own token, in its trigger's tone: the
	kit's schema draws it, on the server too.
-->
<ComposerPrimitive.Mention {...props} />
