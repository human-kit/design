<script lang="ts" module>
	import { tv, type VariantProps } from '@registry/lib/utils';

	/**
	 * A message that stays in the page: a title, words under it, a mark that says its kind, and
	 * maybe an action and a close. The toast's card at rest, for what the page says about itself
	 * rather than about something that just happened.
	 *
	 * The geometry, per size: the boxes at the ends (the action, the close) sit as far from the
	 * edge as from the top, and the ink (mark, words) a step further in. The mark, the first line
	 * of the title, the action and the close share one centre line.
	 */
	export const alertVariants = tv({
		slots: {
			root: 'relative flex w-full items-start rounded-xl text-body',
			icon: 'shrink-0',
			// The words and the action: the action stands at the end of the first line, and drops
			// under the words once the words would get narrower than their basis.
			body: 'flex min-w-0 flex-1 flex-wrap items-start',
			// The 2px above and under the words line them up with the 24px (26px) boxes beside them.
			content: 'min-w-0 py-0.5',
			title: 'font-medium',
			description: '',
			actions: 'flex shrink-0 flex-wrap gap-1.5',
			close: [
				'grid shrink-0 cursor-pointer place-items-center rounded-lg outline-hidden',
				'transition-ink hover:bg-hover focus-visible:shadow-focus'
			],
			bar: 'pointer-events-none absolute start-2 w-0.75 rounded-full'
		},
		variants: {
			variant: {
				// A white card: the colour is the mark's alone, as on a toast.
				outline: {
					root: 'bg-surface text-ink shadow-sm',
					title: 'text-ink',
					description: 'text-ink-muted',
					close: 'text-ink-subtle hover:text-ink'
				},
				// A white card with the tone as a short rule inside its start edge, and no mark: the
				// colour reads at a glance down a stack without tinting the words.
				bar: {
					root: 'bg-surface text-ink shadow-sm',
					title: 'text-ink',
					description: 'text-ink-muted',
					close: 'text-ink-subtle hover:text-ink'
				},
				// The badge's muted tint at card size: no edge, no shadow, the words in the tint's ink.
				// The close keeps that ink too: the subtle grey falls under 3:1 on a tint.
				tint: {}
			},
			size: {
				// One 32px row: the title runs into the words, the boxes 4px from the edges. Words that do
				// not fit wrap onto more lines rather than being cut: an alert is read, not skimmed.
				sm: {
					root: 'gap-2 py-1 ps-2.5 pe-1',
					icon: 'mt-1 size-4 [&_svg]:size-4',
					body: 'gap-x-2 gap-y-1',
					content: 'flex-[1_1_12rem]',
					title: 'me-1.5 inline',
					description: 'inline',
					close: 'size-6 [&_svg]:size-3.5'
				},
				// The card: 12px to the words, 10px to the boxes.
				default: {
					root: 'gap-2.5 py-2.5 ps-3 pe-2.5',
					icon: 'mt-1 size-4 [&_svg]:size-4',
					body: 'gap-x-3 gap-y-2',
					content: 'flex flex-[1_1_12rem] flex-col gap-0.5',
					close: 'size-6 [&_svg]:size-3.5'
				},
				// A roomier card: the emphasis title, a 20px mark, default 26px buttons.
				lg: {
					root: 'gap-3 py-3.5 ps-4 pe-3.5',
					icon: 'mt-0.75 size-5 [&_svg]:size-5',
					body: 'gap-x-4 gap-y-2.5',
					content: 'flex flex-[1_1_14rem] flex-col gap-0.5',
					title: 'text-emphasis',
					close: 'size-6.5 [&_svg]:size-4'
				}
			},
			tone: {
				neutral: { icon: 'text-ink-subtle', bar: 'bg-tone-gray-ink' },
				info: { icon: 'text-info-ink', bar: 'bg-info-ink' },
				success: { icon: 'text-success-ink', bar: 'bg-success-ink' },
				warning: { icon: 'text-warning-ink', bar: 'bg-warning-ink' },
				danger: { icon: 'text-danger-ink', bar: 'bg-danger-ink' }
			}
		},
		compoundVariants: [
			// The rule spans the words, as far from the top and the bottom as the words are.
			{ variant: 'bar', size: 'sm', class: { root: 'ps-5', bar: 'inset-y-2' } },
			{ variant: 'bar', size: 'default', class: { root: 'ps-5', bar: 'inset-y-3' } },
			{ variant: 'bar', size: 'lg', class: { root: 'ps-6', bar: 'inset-y-4' } },
			{
				variant: 'tint',
				tone: 'neutral',
				class: {
					root: 'bg-tone-gray-tint text-tone-gray-tint-ink',
					icon: 'text-tone-gray-tint-dot',
					close: 'text-tone-gray-tint-ink hover:text-tone-gray-tint-ink'
				}
			},
			{
				variant: 'tint',
				tone: 'info',
				class: {
					root: 'bg-tone-blue-tint text-tone-blue-tint-ink',
					icon: 'text-tone-blue-tint-dot',
					close: 'text-tone-blue-tint-ink hover:text-tone-blue-tint-ink'
				}
			},
			{
				variant: 'tint',
				tone: 'success',
				class: {
					root: 'bg-tone-green-tint text-tone-green-tint-ink',
					icon: 'text-tone-green-tint-dot',
					close: 'text-tone-green-tint-ink hover:text-tone-green-tint-ink'
				}
			},
			{
				variant: 'tint',
				tone: 'warning',
				class: {
					root: 'bg-tone-amber-tint text-tone-amber-tint-ink',
					icon: 'text-tone-amber-tint-dot',
					close: 'text-tone-amber-tint-ink hover:text-tone-amber-tint-ink'
				}
			},
			{
				variant: 'tint',
				tone: 'danger',
				class: {
					root: 'bg-tone-red-tint text-tone-red-tint-ink',
					icon: 'text-tone-red-tint-dot',
					close: 'text-tone-red-tint-ink hover:text-tone-red-tint-ink'
				}
			}
		],
		defaultVariants: { variant: 'outline', size: 'default', tone: 'neutral' }
	});

	export type AlertVariant = NonNullable<VariantProps<typeof alertVariants>['variant']>;
	export type AlertSize = NonNullable<VariantProps<typeof alertVariants>['size']>;
	export type AlertTone = NonNullable<VariantProps<typeof alertVariants>['tone']>;
</script>

<script lang="ts">
	import { useLabels } from '@registry/lib/labels';
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import Info from '@lucide/svelte/icons/info';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import X from '@lucide/svelte/icons/x';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'class'> & {
		class?: string;
		/** `soft` is the old name of `tint`, kept so existing code keeps working. */
		variant?: AlertVariant | 'soft';
		size?: AlertSize;
		tone?: AlertTone;
		title?: string;
		/** The words under the title. */
		children?: Snippet;
		/**
		 * Buttons at the end of the first line, `size="sm"` (`size="default"` in a large alert).
		 * They drop under the words when the alert is narrow.
		 */
		actions?: Snippet;
		/** Your own mark in place of the kind's. `bar` draws none. */
		icon?: Snippet;
		/** Called by the close button; without it, there is none. */
		onDismiss?: () => void;
		/** The name of the close button, read aloud. */
		dismissLabel?: string;
	};

	let {
		variant = 'outline',
		size = 'default',
		tone = 'neutral',
		title,
		children,
		actions,
		icon,
		onDismiss,
		dismissLabel,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const resolvedVariant = $derived<AlertVariant>(variant === 'soft' ? 'tint' : variant);
	const styles = $derived(alertVariants({ variant: resolvedVariant, size, tone }));
	const marks = {
		neutral: Info,
		info: Info,
		success: CircleCheck,
		warning: TriangleAlert,
		danger: CircleAlert
	};
	const Mark = $derived(marks[tone]);
</script>

<!--
	No live role of its own: one on a message that is in the page from the start is read with the
	page, and once more on every change. For one shown in answer to the user, pass
	`role="alert"` (urgent) or `role="status"`.
-->
<div class={styles.root({ class: className })} {...restProps}>
	{#if resolvedVariant === 'bar'}
		<span class={styles.bar()} aria-hidden="true"></span>
	{:else}
		<span class={styles.icon()} aria-hidden="true">
			{#if icon}{@render icon()}{:else}<Mark />{/if}
		</span>
	{/if}
	<div class={styles.body()}>
		<div class={styles.content()}>
			{#if title}<p class={styles.title()}>{title}</p>{/if}
			{#if children}<div class={styles.description()}>{@render children()}</div>{/if}
		</div>
		{#if actions}<div class={styles.actions()}>{@render actions()}</div>{/if}
	</div>
	{#if onDismiss}
		<button
			type="button"
			class={styles.close()}
			aria-label={dismissLabel ?? labels.dismiss}
			onclick={onDismiss}
		>
			<X aria-hidden="true" />
		</button>
	{/if}
</div>
