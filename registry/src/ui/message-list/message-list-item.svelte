<script lang="ts">
	import {
		messageListVariants,
		type MessageGroup,
		type MessageVariant
	} from './message-list-variants';
	import { arrive, makeWay } from './motion';
	import { springEasing, reducedMotion } from '@registry/lib/motion';
	import { useLabels } from '@registry/lib/labels';
	import { MessageList as MessageListPrimitive } from '@human-kit/ui/message-list';
	import type { ComponentProps, Snippet } from 'svelte';

	type Props = Omit<ComponentProps<typeof MessageListPrimitive.Item>, 'class'> & {
		class?: string;
		/** The box round the message. By default the user's is in the accent and the others grey. */
		variant?: MessageVariant;
		/** The user's own message, at the end of the line. */
		own?: boolean;
		/** Where it stands in a run of one author's messages: see `messageGroup`. */
		group?: MessageGroup;
		/** Over the first message of a run: who wrote it, and when. */
		header?: Snippet;
		/** Beside the last message of a run of another author's: their picture. */
		avatar?: Snippet;
		/** When it was sent. A finger shows it by swiping the messages aside. */
		time?: string;
		/**
		 * The author is writing: three dots. Set it to false with the text in the same item and the
		 * dots turn into the message.
		 */
		typing?: boolean;
		/** Classes for the box round the message. */
		bodyClass?: string;
	};

	let {
		variant,
		own = false,
		group = 'single',
		header,
		avatar,
		time,
		typing = false,
		class: className,
		bodyClass,
		children,
		element = $bindable(),
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const styles = $derived(
		messageListVariants({ variant: variant ?? (own ? 'accent' : 'filled'), own, group })
	);

	let body = $state<HTMLDivElement>();
	// The box the dots had, to grow from it.
	let dots: DOMRect | undefined;
	let height = 0;
	$effect.pre(() => {
		if (!typing || !body) return;
		return () => {
			dots = body!.getBoundingClientRect();
			height = body!.closest('article')!.offsetHeight;
		};
	});
	$effect(() => {
		if (typing || !dots || !body) return;
		const from = dots;
		dots = undefined;
		if (reducedMotion()) return;
		const to = body.getBoundingClientRect();
		const { duration, easing } = springEasing('default');
		const radius = getComputedStyle(body).borderRadius;
		const top = Math.max(0, to.height - from.height);
		const side = Math.max(0, to.width - from.width);
		body.animate(
			[
				{ clipPath: `inset(${top}px ${own ? 0 : side}px 0 ${own ? side : 0}px round ${radius})` },
				{ clipPath: `inset(0 0 0 0 round ${radius})` }
			],
			{ duration, easing }
		);
		body.firstElementChild?.animate([{ opacity: 0 }, { opacity: 1 }], {
			duration: 220,
			easing: 'ease-out'
		});
		const article = body.closest('article')!;
		makeWay(article, article.offsetHeight - height);
	});
</script>

<MessageListPrimitive.Item
	bind:element
	class={styles.item({ class: className })}
	{...restProps}
	{@attach arrive}
>
	{#if header && (group === 'single' || group === 'start')}
		<div class={styles.header({ class: avatar && !own && styles.indented() })}>
			{@render header()}
		</div>
	{/if}
	<div class={styles.line()}>
		{#if avatar && !own}
			<div class={styles.avatar()}>
				{#if group === 'single' || group === 'end'}{@render avatar()}{/if}
			</div>
		{/if}
		<div bind:this={body} class={styles.body({ class: bodyClass })} data-message-body="">
			{#if typing}
				<span class={styles.dots()}>
					<span class="sr-only">{labels.typing}</span>
					{#each [0, 1, 2] as dot (dot)}
						<span class={styles.dot()} style:animation-delay="{dot * 160}ms" aria-hidden="true"
						></span>
					{/each}
				</span>
			{:else}
				<span class="block">{@render children?.()}</span>
			{/if}
		</div>
		{#if time}<span class={styles.time()}>{time}</span>{/if}
	</div>
</MessageListPrimitive.Item>
