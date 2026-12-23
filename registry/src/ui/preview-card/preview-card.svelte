<script lang="ts">
	import { setPreviewCardKit } from './context';
	import { PreviewCard as PreviewCardPrimitive } from '@human-kit/ui/preview-card';
	import { untrack, type ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof PreviewCardPrimitive.Root>;

	let {
		open = $bindable(),
		defaultOpen = false,
		triggerRef = $bindable(),
		children,
		...restProps
	}: Props = $props();

	let ownOpen = $state(untrack(() => defaultOpen));
	const shown = $derived(open ?? ownOpen);
	let peek = $state(false);
	let card = $state.raw<HTMLElement | null>(null);

	setPreviewCardKit({
		get open() {
			return shown;
		},
		set open(next) {
			ownOpen = open = next;
		},
		get trigger() {
			return triggerRef;
		},
		set trigger(next) {
			triggerRef = next;
		},
		get peek() {
			return peek;
		},
		set peek(next) {
			peek = next;
		},
		get card() {
			return card;
		},
		set card(next) {
			card = next;
		}
	});
</script>

<PreviewCardPrimitive.Root
	bind:open={() => shown, (next) => (ownOpen = open = next)}
	bind:triggerRef
	{...restProps}
>
	{@render children?.()}
</PreviewCardPrimitive.Root>
