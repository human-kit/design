<script lang="ts">
	import { dialogContentVariants, type DialogSize } from './dialog-content-variants';
	import { useLabels } from '@registry/lib/labels';
	import { Dialog as DialogPrimitive, getDialogContext } from '@human-kit/ui/dialog';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import { presentationLatch, type Presentation } from '@registry/lib/presentation';
	import * as Drawer from '@registry/ui/drawer';
	import { setDialogForm } from './dialog-form-context';
	import XIcon from '@lucide/svelte/icons/x';
	import type { ComponentProps } from 'svelte';
	import { overlayMotion, type Backdrop } from '@registry/lib/overlay-motion';
	import { cn } from '@registry/lib/utils';
	import { buttonVariants } from '@registry/ui/button';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';

	type Props = ComponentProps<typeof DialogPrimitive.Content> & {
		size?: DialogSize;
		/** Shows a close button in the top corner. */
		showCloseButton?: boolean;
		/** The accessible name of the close button. */
		closeLabel?: string;
		/**
		 * How the dialog shows. `auto`, on a phone, is a sheet from the bottom of the screen, which a
		 * swipe down closes, its footer's buttons within the thumb's reach; elsewhere a panel in the
		 * middle of the screen. A confirmation, `role="alertdialog"`, stays in the middle under
		 * `auto`, as a phone's own alerts do. `dialog` and `sheet` force one.
		 */
		presentation?: Presentation<'dialog'>;
		/**
		 * The CSS class names of the sheet. `class` is the panel's: a width set for the panel would
		 * squeeze the sheet, which spans the screen.
		 */
		sheetClass?: string;
		/** What is behind: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
		/**
		 * What takes the focus when it shows as a sheet, instead of the first control: a field
		 * focused there brings the phone's keyboard up over a dialog opened to be read.
		 */
		sheetFocus?: ComponentProps<typeof DrawerPrimitive.Content>['initialFocus'];
	};

	let {
		class: className,
		size = 'sm',
		children,
		showCloseButton = true,
		closeLabel,
		presentation = 'auto',
		sheetClass,
		sheetFocus,
		backdrop,
		shouldCloseOnEscape = true,
		shouldCloseOnInteractOutside,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const dialog = getDialogContext();

	// Centred or a sheet, decided as the dialog opens and kept while it closes. A confirmation asks
	// one question and waits for the answer: it stays in the middle, where a swipe cannot dismiss
	// it by accident and both answers sit together.
	const alert = $derived(restProps.role === 'alertdialog');
	// A press outside is no answer, so a confirmation ignores it unless asked otherwise.
	const closesOutside = $derived(shouldCloseOnInteractOutside ?? !alert);
	const latch = presentationLatch('dialog');
	const form = $derived(
		latch(dialog?.isOpen ?? false, presentation === 'auto' && alert ? 'dialog' : presentation)
	);
	setDialogForm({
		get form() {
			return form;
		}
	});

	// A sheet as wide as the dialog's size would be, from the `sm` width up.
	const sheetSize = $derived(size === 'sm' ? 'sm' : size === 'md' ? 'md' : 'lg');

	// Mounted only while open: the panel fits the part a phone's keyboard leaves.
	$effect(() => trackVisualViewport());
</script>

{#if form === 'sheet' && dialog}
	<!--
		The sheet: the kit's drawer, opened and closed by the dialog, so the dialog's state, its
		trigger and its `Dialog.Close` buttons keep working. A swipe down, a press outside and Escape
		close the dialog. The title and the description are the dialog's own, and name the sheet.
	-->
	<DrawerPrimitive.Root
		side="bottom"
		open={dialog.isOpen}
		controlledOpen
		triggerRef={dialog.triggerRef}
		{shouldCloseOnEscape}
		shouldCloseOnInteractOutside={closesOutside}
		onOpenChange={(open) => {
			if (!open) dialog.close('imperative-action');
		}}
	>
		<Drawer.Content
			side="bottom"
			size={sheetSize}
			{showCloseButton}
			{closeLabel}
			{backdrop}
			data-presentation="sheet"
			{...restProps}
			aria-labelledby={restProps['aria-labelledby'] ?? dialog.labelledBy}
			aria-describedby={restProps['aria-describedby'] ?? dialog.describedBy}
			class={sheetClass}
			initialFocus={sheetFocus}
		>
			{@render children?.()}
		</Drawer.Content>
	</DrawerPrimitive.Root>
{:else}
	<DialogPrimitive.Portal>
		<DialogPrimitive.Overlay data-backdrop={backdrop} class={overlayMotion.backdrop} />
		<DialogPrimitive.Content
			data-presentation="dialog"
			{shouldCloseOnEscape}
			shouldCloseOnInteractOutside={closesOutside}
			class={dialogContentVariants({ size, class: cn(className) })}
			{...restProps}
		>
			{@render children?.()}
			<!-- After the content on purpose: the focus goes to the first control in the order of the
		     page, and a close button first would take it in every dialog. A key pressed out of
		     habit would then close the dialog that just opened. It is placed in the corner, thus
		     the order on screen does not change. -->
			{#if showCloseButton}
				<DialogPrimitive.Close
					class={buttonVariants({
						variant: 'ghost',
						size: 'icon-sm',
						// In the corner, as far in as a row sits in a panel, so its corner and the panel's
						// run parallel. On touch, level with the title.
						class:
							'touch:top-4 touch:end-4 absolute end-[var(--panel-pad,0.25rem)] top-[var(--panel-pad,0.25rem)] z-20'
					})}
				>
					<XIcon aria-hidden="true" />
					<span class="sr-only">{closeLabel ?? labels.close}</span>
				</DialogPrimitive.Close>
			{/if}
		</DialogPrimitive.Content>
	</DialogPrimitive.Portal>
{/if}
