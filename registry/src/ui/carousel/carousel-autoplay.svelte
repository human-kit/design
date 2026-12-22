<script lang="ts">
	import { getCarouselStyles } from './context';
	import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';
	import Pause from '@lucide/svelte/icons/pause';
	import Play from '@lucide/svelte/icons/play';
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof CarouselPrimitive.Autoplay>;

	let {
		class: className,
		children: content,
		playing = $bindable(),
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const styles = getCarouselStyles();
</script>

<CarouselPrimitive.Autoplay
	bind:playing
	bind:element
	class={styles().autoplay({ class: className })}
	{...restProps}
>
	{#snippet children(state)}
		{#if content}
			{@render content(state)}
		{:else if state.playing}
			<Pause aria-hidden="true" />
		{:else}
			<Play aria-hidden="true" />
		{/if}
	{/snippet}
</CarouselPrimitive.Autoplay>
