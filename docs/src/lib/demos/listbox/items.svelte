<script lang="ts">
	import * as Listbox from '@registry/ui/listbox';

	type Code = { id: string; label: string };

	// A long list made from an array: only the rows near the viewport are drawn.
	const codes: Code[] = Array.from({ length: 2000 }, (_, index) => {
		const id = `Z${String(index).padStart(4, '0')}`;
		return { id, label: `${id} · Procedure ${index + 1}` };
	});
</script>

<Listbox.Root
	aria-label="Procedure code"
	items={codes}
	getItemKey={(item) => (item as Code).id}
	virtualizer={{}}
	class="h-56 w-64"
>
	{#snippet children(item)}
		<!-- The wrapper does not carry the item type through, thus the cast. -->
		{@const code = item as Code}
		<Listbox.Item id={code.id}>{code.label}</Listbox.Item>
	{/snippet}
</Listbox.Root>
