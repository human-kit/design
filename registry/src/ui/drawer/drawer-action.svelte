<script lang="ts">
	import { Button as ButtonPrimitive } from '@human-kit/ui/button';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import type { ComponentProps, Snippet } from 'svelte';
	import { drawerActionVariants, type DrawerActionTone } from './drawer-bar-variants';

	type Props = Omit<ComponentProps<typeof ButtonPrimitive.Root>, 'children' | 'class'> & {
		class?: string;
		/** The words of the action. */
		children?: Snippet;
		/** `cancel`, the way out, or `confirm`, the action the sheet is for. */
		tone?: DrawerActionTone;
		/** Closes the drawer when pressed, as `Drawer.Close` does. */
		close?: boolean;
	};

	let {
		tone = 'cancel',
		close = false,
		class: className,
		children,
		...restProps
	}: Props = $props();

	const classes = $derived(drawerActionVariants({ tone, class: className }));
</script>

{#if close}
	<DrawerPrimitive.Close
		class={classes}
		{...restProps as ComponentProps<typeof DrawerPrimitive.Close>}
		>{@render children?.()}</DrawerPrimitive.Close
	>
{:else}
	<ButtonPrimitive.Root class={classes} {...restProps}>{@render children?.()}</ButtonPrimitive.Root>
{/if}
