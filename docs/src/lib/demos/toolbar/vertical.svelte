<script lang="ts">
	import * as Toolbar from '@registry/ui/toolbar';
	import * as Button from '@registry/ui/button';
	import Pointer from '@lucide/svelte/icons/mouse-pointer-2';
	import Ruler from '@lucide/svelte/icons/ruler';
	import Type from '@lucide/svelte/icons/type';
	import Zoom from '@lucide/svelte/icons/zoom-in';
</script>

<Toolbar.Root variant="outline" orientation="vertical" aria-label="Ultrasound tools">
	<Button.Root variant="ghost" size="icon" aria-label="Select"><Pointer /></Button.Root>
	<Button.Root variant="ghost" size="icon" aria-label="Measure"><Ruler /></Button.Root>
	<Button.Root variant="ghost" size="icon" aria-label="Label"><Type /></Button.Root>
	<Toolbar.Separator />
	<Button.Root variant="ghost" size="icon" aria-label="Zoom"><Zoom /></Button.Root>
</Toolbar.Root>
