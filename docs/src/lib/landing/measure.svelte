<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Input from '@registry/ui/input';
	import * as Select from '@registry/ui/select';

	/**
	 * The kit's one measure, drawn as a specimen: the three sizes of a control, each between two rules
	 * that height apart, with the height marked where the rules start. A button, a field and a
	 * select stand between them, edge on edge. Under them, the four looks every field of the kit comes in.
	 *
	 * The rules stand the control's own height token apart, so they frame the parts in either density.
	 * The specimen shows what the reader's device draws: on touch the parts are 32, 40 and 44, and
	 * the marks say so. Forcing the compact density here would hand a phone 24px targets and a field
	 * under 16px type, which zooms the page on focus, to document a measure the phone never uses.
	 * The touch marks are written out, as CSS cannot print a length: an e2e test holds them to the
	 * rendered heights.
	 */
	const SIZES = [
		{ size: 'sm', name: 'small', height: 'var(--control-height-sm)', px: 24, touch: 32 },
		{ size: 'default', name: 'default', height: 'var(--control-height)', px: 26, touch: 40 },
		{ size: 'lg', name: 'large', height: 'var(--control-height-lg)', px: 30, touch: 44 }
	] as const;
	const LOOKS = ['default', 'filled', 'ghost', 'underline'] as const;

	const terms = [
		{ id: 'cash', label: 'Cash' },
		{ id: '30', label: '30 days' },
		{ id: '60', label: '60 days' }
	];
</script>

<div class="flex flex-col gap-(--room-stack) p-5">
	{#each SIZES as { size, name, height, px, touch } (size)}
		<div class="flex items-center gap-(--room-gap)" data-measure={size}>
			<span
				class="text-caption text-ink-subtle w-[2ch] font-mono tabular-nums"
				aria-hidden="true"
				data-measure-mark
			>
				<span class="touch:hidden">{px}</span><span class="touch:inline hidden">{touch}</span>
			</span>
			<!-- Two rules, the height apart, run from the mark: every part stands between them, edge
			     on edge. They pass under the parts, thus a part's own edge is drawn whole. -->
			<div
				class="before:bg-line-strong after:bg-line-strong relative isolate flex min-w-0 flex-1 items-center gap-(--room-gap) pe-5 before:absolute before:inset-x-0 before:-top-px before:-z-10 before:h-px after:absolute after:inset-x-0 after:-bottom-px after:-z-10 after:h-px"
				style:height
				data-measure-rules
			>
				<!-- The height, as a drawing marks it: a line between two ticks, on the rules. -->
				<span
					class="border-ink-subtle before:bg-ink-subtle relative -my-px me-1 w-1.5 shrink-0 self-stretch border-y before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2"
					aria-hidden="true"
				></span>
				<Button.Root {size}>Save</Button.Root>
				<Button.Root {size} variant="outline" class="max-sm:hidden">Cancel</Button.Root>
				<Input.Root
					{size}
					value="Andes Lab S.A."
					aria-label="Supplier, {name} size"
					class="flex-1"
				/>
				<Select.Root items={terms} value="30" aria-label="Payment terms, {name} size">
					<Select.Trigger {size} class="w-28 max-sm:hidden" />
					<Select.Content>
						{#each terms as term (term.id)}
							<Select.Item id={term.id}>{term.label}</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
			</div>
		</div>
	{/each}
</div>

<div class="grid grid-cols-2 gap-x-3 gap-y-(--room-stack) p-5 sm:grid-cols-4">
	{#each LOOKS as look (look)}
		<div class="min-w-0">
			<Input.Root variant={look} placeholder="Supplier" aria-label="A field, {look}" />
			<p class="text-caption text-ink-subtle mt-2 font-mono">{look}</p>
		</div>
	{/each}
</div>
