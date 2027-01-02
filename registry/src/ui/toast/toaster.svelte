<script lang="ts">
	import { type ToastData, toastVariants } from './toaster-variants';
	import { swap } from './swap';
	import { useLabels } from '@registry/lib/labels';
	import { phoneQuery } from '@registry/lib/presentation';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { Toast as ToastPrimitive, type ToastItem } from '@human-kit/ui/toast';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import Info from '@lucide/svelte/icons/info';
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import X from '@lucide/svelte/icons/x';
	import type { ComponentProps, Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { buttonVariants } from '@registry/ui/button';

	type Props = Omit<ComponentProps<typeof ToastPrimitive.Provider>, 'children'> & {
		/** The app. Anything under it reaches the manager with `useToastManager()`. */
		children?: Snippet;
		/** The name of the close button, read aloud. */
		closeLabel?: string;
		/**
		 * The edge of the screen the stack stands at. Unset, a phone takes the top, so the buttons
		 * at the foot of a sheet stay free, and any other screen the bottom. At the top a toast
		 * enters, leaves and is swiped away upward.
		 */
		position?: 'bottom' | 'top';
	};

	let { manager = $bindable(), closeLabel, position, children, ...restProps }: Props = $props();

	const labels = useLabels();

	const styles = toastVariants();
	// The look follows the screen in CSS; only the swipe is a matter for the script.
	const phone = new MediaQuery(phoneQuery, false);
	// Towards its own edge of the screen, or to the side.
	const swipeDirection = $derived([
		position ?? (phone.current ? 'top' : 'bottom'),
		'right'
	] as const);

	// While there are toasts, one at the top follows a phone's keyboard as it pans the page.
	const shown = $derived(!!manager?.toasts.length);
	$effect(() => {
		if (shown) return trackVisualViewport();
	});

	// The kind sets the mark beside the words; the colour is the mark's alone.
	const marks: Record<string, { icon: typeof Info; class: string }> = {
		success: { icon: CircleCheck, class: 'text-success-ink' },
		error: { icon: CircleAlert, class: 'text-danger-ink' },
		warning: { icon: TriangleAlert, class: 'text-warning-ink' },
		info: { icon: Info, class: 'text-ink-subtle' },
		loading: {
			icon: LoaderCircle,
			class: 'text-ink-subtle animate-spin motion-reduce:animate-none'
		}
	};
</script>

<ToastPrimitive.Provider bind:manager {...restProps}>
	{@render children?.()}
	<ToastPrimitive.Viewport class={styles.viewport()} data-toast-side={position ?? 'auto'}>
		{#snippet children(toast: ToastItem)}
			{@const mark = toast.type ? marks[toast.type] : undefined}
			{@const action = (toast.data as ToastData | undefined)?.action}
			{@const said = `${toast.type} ${toast.title} ${toast.description}`}
			<ToastPrimitive.Root
				{toast}
				class={styles.root()}
				swipeDirection={[...swipeDirection]}
				{@attach swap(said)}
			>
				{#if mark}
					<span data-toast-mark class={styles.icon({ class: mark.class })} aria-hidden="true">
						<mark.icon />
					</span>
				{/if}
				<div data-toast-words class="flex min-w-0 flex-1 flex-col">
					<ToastPrimitive.Content class={styles.content()}>
						{#if toast.title}<ToastPrimitive.Title class={styles.title()} />{/if}
						{#if toast.description}<ToastPrimitive.Description class={styles.description()} />{/if}
					</ToastPrimitive.Content>
					{#if action}
						<ToastPrimitive.Action
							class={buttonVariants({ variant: 'outline', size: 'sm', class: styles.action() })}
							onclick={action.onClick}>{action.label}</ToastPrimitive.Action
						>
					{/if}
				</div>
				<ToastPrimitive.Close aria-label={closeLabel ?? labels.close} class={styles.close()}
					><X /></ToastPrimitive.Close
				>
			</ToastPrimitive.Root>
		{/snippet}
	</ToastPrimitive.Viewport>
</ToastPrimitive.Provider>
