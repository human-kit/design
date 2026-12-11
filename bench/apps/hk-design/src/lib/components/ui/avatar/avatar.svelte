<script lang="ts">
	import {
		avatarVariants,
		type AvatarSize,
		avatarFillClass,
		toneForName,
		initialsOf
	} from './avatar-variants';
	import { type BadgeTone } from '#lib/components/ui/badge/index.ts';
	import { Avatar as AvatarPrimitive } from '@human-kit/ui/avatar';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof AvatarPrimitive.Root>, 'children'> & {
		/** Who or what it shows. It gives the initials, the tone and the name read out. */
		name: string;
		/** A picture: it takes the place of the initials, in the same box. */
		src?: string;
		size?: AvatarSize;
		/** A tone of its own, instead of the one the name gives. */
		tone?: BadgeTone;
		/** Leave it unnamed when the name is already written beside it, so it is not read twice. */
		decorative?: boolean;
	};

	let {
		name,
		src,
		size = 'default',
		tone,
		decorative = false,
		class: className,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const styles = $derived(avatarVariants({ size }));
	const toneClass = $derived(avatarFillClass(tone ?? toneForName(name)));
</script>

<!--
	The picture is shown once it has loaded, and the initials until then, or when it fails: a
	broken picture never shows. Its name goes on the picture, or on the initials in its place.
-->
<AvatarPrimitive.Root bind:element class={styles.root({ class: className })} {...restProps}>
	<AvatarPrimitive.Image {src} alt={decorative ? '' : name} class={styles.image()} />
	<AvatarPrimitive.Fallback class={styles.fallback({ class: toneClass })}>
		{initialsOf(name)}
	</AvatarPrimitive.Fallback>
</AvatarPrimitive.Root>
