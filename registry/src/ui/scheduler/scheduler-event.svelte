<script lang="ts">
	import { getSchedulerClasses, getSchedulerShell } from './context';
	import { schedulerEventVariants } from './scheduler-event-variants';
	import type { SchedulerEvent } from './types';
	import { wholeWords } from './words';
	import { badgeDotClass, badgeToneClass } from '@registry/ui/badge/badge-variants';
	import { Scheduler as SchedulerPrimitive } from '@human-kit/ui/scheduler';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof SchedulerPrimitive.Event>, 'class'> & { class?: string };

	let { item, class: className, children, ...restProps }: Props = $props();

	const read = getSchedulerClasses();
	const shell = getSchedulerShell();
	const classes = $derived(read());
	const tone = $derived((item.event as SchedulerEvent).tone ?? 'blue');
	const layout = $derived(
		item.view === 'agenda' ? 'row' : item.view === 'month' || item.bar ? 'bar' : 'block'
	);
	const styles = $derived(schedulerEventVariants({ layout }));
	const start = $derived(item.timeText.split(/\s*[–-]\s*/)[0]);
	const words = $derived(item.event.title?.split(' ') ?? []);
	const selected = $derived(layout !== 'row' && shell?.().opened === item.event.id);
</script>

<SchedulerPrimitive.Event
	{item}
	class={styles.base({
		class: [layout !== 'row' && badgeToneClass(tone, 'default'), classes?.event, className]
	})}
	data-selected={selected ? 'true' : undefined}
	{...restProps}
>
	{#if layout === 'row'}
		<span class={styles.dot({ class: badgeDotClass(tone) })} aria-hidden="true"></span>
	{:else if !item.continuesBefore || layout === 'block'}
		<span class={styles.stripe({ class: badgeDotClass(tone) })} aria-hidden="true"></span>
	{/if}
	<span class={styles.content()}>
		{#if children}
			{@render children()}
		{:else}
			{#if layout === 'row'}
				<span class={styles.title({ class: classes?.eventTitle })}>{item.event.title}</span>
			{:else}
				<span class={styles.title({ class: classes?.eventTitle })} {@attach wholeWords}>
					<!-- eslint-disable-next-line svelte/no-useless-mustaches -- a bare space here is trimmed -->
					{#each words as word, index (index)}<span class="inline-block">{word}</span>{' '}{/each}
				</span>
			{/if}
			<span class={styles.time({ class: classes?.eventTime })}>
				{#if layout === 'block'}
					<!-- A narrow column has room for the start alone. -->
					<span class="max-sm:[@container(max-width:8rem)]:hidden">{item.timeText}</span><span
						class="hidden max-sm:[@container(max-width:8rem)]:inline">{start}</span
					>
				{:else}
					{item.timeText}
				{/if}
			</span>
		{/if}
	</span>
</SchedulerPrimitive.Event>
