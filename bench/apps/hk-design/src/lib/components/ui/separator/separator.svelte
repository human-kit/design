<script lang="ts">
	import { separatorVariants } from './separator-variants';
	import { Separator as SeparatorPrimitive } from '@human-kit/ui/separator';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof SeparatorPrimitive>;

	let {
		class: className,
		value = $bindable(),
		element = $bindable(null),
		...restProps
	}: Props = $props();
</script>

<!--
	Mark it `decorative` when the content already breaks there, as between two sections with
	headings: a screen reader then skips it. A splitter needs a name (`aria-label="Resize list"`)
	and `aria-controls` pointing at the pane it sizes.
-->
<SeparatorPrimitive
	bind:element
	bind:value
	class={separatorVariants({ class: className })}
	{...restProps}
/>
