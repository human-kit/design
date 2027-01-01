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
	const classes = $derived(
		cn(
			// The box and the rail are the group's: its toggles are all bare ones.
			toggleVariants({ size: look.size }),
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
