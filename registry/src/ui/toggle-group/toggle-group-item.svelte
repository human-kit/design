<script lang="ts">
	import { ToggleGroup as ToggleGroupPrimitive } from '@human-kit/ui/toggle-group';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { toggleVariants } from '@registry/ui/toggle';
	import { getToggleGroupLook, toggleGroupVariants } from './toggle-group-variants';

	type Props = ComponentProps<typeof ToggleGroupPrimitive.Item>;

	let { class: className, element = $bindable(null), ...restProps }: Props = $props();

	const lookOf = getToggleGroupLook();
	const look = $derived(lookOf());
	// A toggle of its own look; on a rail (`segment`) a bare one, the chip is the group's.
	const classes = $derived(
		cn(
			toggleVariants({
				variant: look.variant === 'outline' ? 'outline' : 'ghost',
				size: look.size
			}),
			toggleGroupVariants({
				variant: look.variant,
				orientation: look.orientation,
				size: look.size
			}).item(),
			className
		)
	);
</script>

<ToggleGroupPrimitive.Item bind:element class={classes} {...restProps} />
