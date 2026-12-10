<script lang="ts">
	import { inputVariants, type InputVariant, type InputSize } from './input-variants';
	import { cn } from '@registry/lib/utils';
	import { Input as InputPrimitive } from '@human-kit/ui/input';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof InputPrimitive>, 'size'> & {
		variant?: InputVariant;
		size?: InputSize;
	};

	let {
		variant = 'default',
		size = 'default',
		class: className,
		value = $bindable(),
		element = $bindable(null),
		...restProps
	}: Props = $props();
</script>

<InputPrimitive
	bind:value
	bind:element
	class={inputVariants({ variant, size, class: cn(className) })}
	{...restProps}
/>
