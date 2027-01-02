<script lang="ts">
	import { setMenubarKit } from './context';
	import { menubarVariants, type MenubarVariant } from './menubar-variants';
	import { openPill, pressDrag } from './motion';
	import { Menubar as MenubarPrimitive } from '@human-kit/ui/menubar';
	import type { ComponentProps } from 'svelte';

	// It takes over from the fill of the pressed name, so it is there at once: faded in, the two left
	// a gap that read as a blink. It fades out, unless the name has its own fill back by then.
	const PILL = [
		'pointer-events-none absolute top-0 left-0 rounded-[var(--control-radius,0.5rem)] corner-control bg-ink/7',
		'opacity-0 transition-opacity duration-150 data-shown:opacity-100 data-shown:duration-0',
		// Said of the bar by name: a `:has()` on any element makes every press restyle the page.
		'in-[[data-menubar-root]:has(>[data-menubar-trigger]:is([data-hovered],[data-pressed]))]:duration-0'
	];

	type Props = Omit<ComponentProps<typeof MenubarPrimitive.Root>, 'class'> & {
		class?: string;
		variant?: MenubarVariant;
	};

	let {
		variant = 'ghost',
		class: className,
		value = $bindable(),
		element = $bindable(null),
		children: menus,
		...restProps
	}: Props = $props();

	setMenubarKit({
		get element() {
			return element;
		}
	});

	$effect(() => {
		if (element) return pressDrag(element);
	});
</script>

<MenubarPrimitive.Root
	bind:value
	bind:element
	class={menubarVariants({ variant, class: className })}
	{...restProps}
>
	<span aria-hidden="true" data-menubar-pill class={PILL} {@attach openPill}></span>
	{@render menus?.()}
</MenubarPrimitive.Root>
