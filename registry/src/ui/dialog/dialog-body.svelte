<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '@registry/lib/utils';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { underOverlay, type Under } from '@registry/lib/scroll-under';

	type Props = HTMLAttributes<HTMLDivElement> & {
		/**
		 * The body runs under the header and the footer while it scrolls, and blurs away there. Set
		 * `false` to keep the three one after the other.
		 */
		scrollUnder?: boolean;
	};

	let { class: className, children, scrollUnder = true, ...restProps }: Props = $props();

	let under = $state<Under>();
</script>

<!-- What the dialog holds. It alone scrolls: the title and the footer stay in place, and it runs
     under them. -->
<div
	class={cn(
		'flex min-h-0 flex-1 scroll-py-3 flex-col gap-3 overflow-y-auto px-[var(--overlay-px,0.75rem)] pt-1 pb-4',
		'touch:gap-4 touch:pb-[var(--overlay-px,0.75rem)]',
		className
	)}
	data-overlay-part
	{@attach scrollUnder && underOverlay((next) => (under = next))}
	{...restProps}
>
	{@render children?.()}
</div>
{#if under}<ScrollEdge.Beside {under} />{/if}
