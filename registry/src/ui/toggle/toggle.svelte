<script lang="ts">
	import { toggleVariants, type ToggleVariant, type ToggleSize } from './toggle-variants';
	import { Toggle as TogglePrimitive } from '@human-kit/ui/toggle';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof TogglePrimitive.Root> & {
		variant?: ToggleVariant;
		size?: ToggleSize;
	};

	let {
		variant = 'ghost',
		size = 'default',
		selected = $bindable(),
		class: className,
		element = $bindable(null),
		...restProps
	}: Props = $props();
</script>

<!--
	An icon alone needs a name (`aria-label="Bold"`). Keep the name the same in and out: the
	button says whether it is pressed, the name should not say it again.
-->
<TogglePrimitive.Root
	bind:element
	bind:selected
	class={toggleVariants({ variant, size, class: className })}
	{...restProps}
/>
