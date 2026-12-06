<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Input from '@registry/ui/input';
	import * as Select from '@registry/ui/select';

	/**
	 * The kit's one measure, drawn as a specimen: the three sizes of a control, each between two rules
	 * that height apart, with the height marked where the rules start. A button, a field and a
	 * select stand between them, edge on edge. Under them, the four looks every field of the kit comes in.
	 */
	const SIZES = [
		{ size: 'sm', px: 24 },
		{ size: 'default', px: 26 },
		{ size: 'lg', px: 30 }
	] as const;
	const LOOKS = ['default', 'filled', 'ghost', 'underline'] as const;

	const terms = [
		{ id: 'cash', label: 'Cash' },
		{ id: '30', label: '30 days' },
		{ id: '60', label: '60 days' }
	];
</script>

<div class="flex flex-col gap-4 p-5">
	{#each SIZES as { size, px } (size)}
		<div class="flex items-center gap-2">
			<span class="text-caption text-ink-subtle w-4 font-mono tabular-nums" aria-hidden="true">
				{px}
			</span>
			<!-- Two rules, the height apart, run from the mark: every part stands between them, edge
			     on edge. They pass under the parts, thus a part's own edge is drawn whole. -->
			<div
				class="before:bg-line-strong after:bg-line-strong relative isolate flex min-w-0 flex-1 items-center gap-2 pe-5 before:absolute before:inset-x-0 before:-top-px before:-z-10 before:h-px after:absolute after:inset-x-0 after:-bottom-px after:-z-10 after:h-px"
				style:height="{px}px"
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
					value="Andes Lab S.A.S."
					aria-label="Supplier, {px} pixels tall"
					class="flex-1"
				/>
				<Select.Root items={terms} value="30" aria-label="Payment terms, {px} pixels tall">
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

<div class="grid grid-cols-2 gap-x-3 gap-y-4 p-5 sm:grid-cols-4">
	{#each LOOKS as look (look)}
		<div class="min-w-0">
			<Input.Root variant={look} placeholder="Supplier" aria-label="A field, {look}" />
			<p class="text-caption text-ink-subtle mt-2 font-mono">{look}</p>
		</div>
	{/each}
</div>
