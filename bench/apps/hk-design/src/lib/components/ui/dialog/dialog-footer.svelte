<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import {
		overlayFooterVariants,
		type OverlayFooterOrientation
	} from '#lib/overlay-footer.ts';
	import { cn } from '#lib/utils.ts';

	type Props = HTMLAttributes<HTMLDivElement> & {
		/** `horizontal`: in a row from `sm` up. `vertical`: stacked at every width. */
		orientation?: OverlayFooterOrientation;
	};

	let { class: className, orientation = 'horizontal', children, ...restProps }: Props = $props();
</script>

<div
	class={overlayFooterVariants({ orientation, class: cn(className) })}
	data-orientation={orientation}
	{...restProps}
>
	{@render children?.()}
</div>
