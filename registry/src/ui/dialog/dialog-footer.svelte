<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import {
		overlayFooterVariants,
		type OverlayFooterOrientation
	} from '@registry/lib/overlay-footer';
	import { cn } from '@registry/lib/utils';

	type Props = HTMLAttributes<HTMLDivElement> & {
		/** `horizontal`: in a row from `sm` up. `vertical`: stacked at every width. */
		orientation?: OverlayFooterOrientation;
	};

	let { class: className, orientation = 'horizontal', children, ...restProps }: Props = $props();
</script>

<div
	class={overlayFooterVariants({ orientation, class: cn(className) })}
	data-orientation={orientation}
	data-overlay-part
	data-overlay-footer
	{...restProps}
>
	{@render children?.()}
</div>
