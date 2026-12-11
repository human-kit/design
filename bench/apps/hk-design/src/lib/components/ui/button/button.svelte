<script lang="ts">
	import {
		buttonVariants,
		buttonCountVariants,
		type ButtonVariant,
		type ButtonIntent,
		type ButtonSize
	} from './button-variants';
	import { Button as ButtonPrimitive } from '@human-kit/ui/button';
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import type { Component, ComponentProps, Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import ButtonAnchor from './button-anchor.svelte';

	type OwnProps = {
		children?: Snippet;
		variant?: ButtonVariant;
		/** `danger` for an action that destroys or cannot be undone. */
		intent?: ButtonIntent;
		size?: ButtonSize;
		/**
		 * The icon that leads the label. Give it here, not first in `children`: a label led by an
		 * icon starts a step closer to its edge, and only this prop tells the button so. An icon
		 * after the label, or an icon alone, goes in `children`.
		 */
		icon?: Component<Record<string, unknown>>;
		/** How many records the action touches, at the end of the label ("Approve 12"). */
		count?: number;
	};

	type ButtonProps = Omit<ComponentProps<typeof ButtonPrimitive.Root>, 'children'> &
		OwnProps & { href?: undefined };

	/**
	 * With `href` the button is an `<a>`: it goes somewhere instead of doing something. It keeps
	 * every look and state of the button. `disabled` takes its address away; `pending` is for an
	 * action that runs, thus a link has none.
	 */
	type AnchorProps = Omit<HTMLAnchorAttributes, 'children' | 'class'> &
		OwnProps & {
			href: string;
			class?: string;
			disabled?: boolean | null;
			pending?: never;
			element?: HTMLAnchorElement | null;
		};

	type Props = ButtonProps | AnchorProps;

	let {
		variant = 'default',
		intent = 'neutral',
		size = 'default',
		class: className,
		pending = false,
		icon: Icon,
		count,
		children,
		href,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const classes = $derived(
		buttonVariants({
			variant,
			intent,
			size,
			iconed: Icon !== undefined,
			counted: count !== undefined,
			class: className
		})
	);
</script>

{#snippet content()}
	{#if children || Icon}
		<!-- While pending, the label stays in the layout and in the accessible name. Only its
		     paint goes away. -->
		<span
			class={variant === 'link' ? 'contents' : 'inline-flex min-w-0 items-center gap-[inherit]'}
			class:invisible={pending}
		>
			{#if Icon}
				<Icon />
			{/if}
			{@render children?.()}
			{#if count !== undefined}
				<span class={buttonCountVariants({ variant, intent })}>{count}</span>
			{/if}
		</span>
	{/if}
	{#if pending}
		<span class="absolute inset-0 flex items-center justify-center" aria-hidden="true">
			<LoaderCircle class="animate-spin motion-reduce:animate-none" />
		</span>
	{/if}
{/snippet}

{#if href !== undefined}
	<ButtonAnchor
		class={classes}
		{href}
		bind:element={() => element as HTMLAnchorElement | null, (next) => (element = next)}
		{...restProps as Omit<AnchorProps, keyof OwnProps | 'href' | 'class' | 'element' | 'pending'>}
	>
		{@render content()}
	</ButtonAnchor>
{:else}
	<ButtonPrimitive.Root
		class={classes}
		{pending}
		bind:element={() => element as HTMLButtonElement | null, (next) => (element = next)}
		{...restProps as Omit<ButtonProps, keyof OwnProps | 'href' | 'class' | 'element' | 'pending'>}
	>
		{@render content()}
	</ButtonPrimitive.Root>
{/if}
