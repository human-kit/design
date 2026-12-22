<script lang="ts">
	import { messageListVariants } from './message-list-variants';
	import { getMessageListContext } from '@human-kit/ui/message-list';
	import type { MessageKey } from '@human-kit/ui/message-list';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
		class?: string;
		/** The day of the message with this key, the one at the top edge. */
		children: Snippet<[key: MessageKey]>;
	};

	let { class: className, children, ...restProps }: Props = $props();

	const list = getMessageListContext();
	const styles = messageListVariants();

	let element = $state<HTMLDivElement>();
	// Hidden at the latest message, where it would only cover text, and while a day's own rule is
	// at the top.
	let covered = $state(false);

	// It shows while the list is scrolled, and leaves once it rests.
	let scrolling = $state(false);

	$effect(() => {
		// The viewport is the list's other child: its own reference is not reactive.
		const viewport = element?.parentElement?.querySelector<HTMLElement>('[role="feed"]');
		if (!viewport) return;
		// It changes which rules are in the page, or where.
		void list?.firstVisibleKey;

		let frame = 0;
		let rest: ReturnType<typeof setTimeout>;
		const moved = () => {
			scrolling = true;
			clearTimeout(rest);
			rest = setTimeout(() => (scrolling = false), 1200);
			schedule();
		};
		function check() {
			const top = viewport!.getBoundingClientRect().top;
			const height = element!.offsetHeight;
			covered = [...viewport!.querySelectorAll('[data-message-list-date]')].some((rule) => {
				const box = rule.getBoundingClientRect();
				return box.bottom > top && box.top < top + height * 2;
			});
		}
		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(check);
		};
		schedule();
		viewport.addEventListener('scroll', moved, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(rest);
			viewport.removeEventListener('scroll', moved);
		};
	});

	const hidden = $derived(
		!scrolling || covered || !list || list.atBottom || list.firstVisibleKey === undefined
	);
</script>

<!-- The rules in the list name the days to a screen reader: this one is for the eye. -->
<div
	bind:this={element}
	aria-hidden="true"
	data-hidden={hidden || undefined}
	class={styles.sticky({ class: className })}
	{...restProps}
>
	{#if list?.firstVisibleKey !== undefined}{@render children(list.firstVisibleKey)}{/if}
</div>
