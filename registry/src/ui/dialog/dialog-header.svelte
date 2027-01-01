<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '@registry/lib/utils';
	import { getDialogForm } from './dialog-form-context';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLDivElement> = $props();

	const dialog = getDialogForm();
</script>

<!-- The title and what it says, on the sheet of the body: what the dialog asks and what it
     holds read as one thing. The end keeps the room of the close button. -->
<div
	class={cn(
		'flex shrink-0 flex-col gap-0.5 py-2.5 ps-[var(--overlay-px,0.75rem)] pe-10',
		// On touch the room of a phone's sheet: the text's side room over the title.
		// In a sheet, the drawer's: the grab bar already stands above it.
		dialog?.form === 'sheet'
			? 'touch:gap-1 touch:pt-4 touch:pe-14 touch:pb-3'
			: 'touch:gap-1 touch:pt-5 touch:pe-14 touch:pb-3',
		className
	)}
	data-overlay-header
	{...restProps}
>
	{@render children?.()}
</div>
