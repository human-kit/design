<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '@registry/lib/utils';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<!-- What the dialog holds. It alone scrolls: the title and the footer stay in place. -->
<div
	class={cn(
		'flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-[var(--overlay-px,0.75rem)] pt-1 pb-4',
		'touch:gap-4 touch:pb-[var(--overlay-px,0.75rem)]',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
