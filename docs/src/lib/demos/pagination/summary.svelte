<script lang="ts">
	import * as Pagination from '@registry/ui/pagination';

	const total = 236;
	const perPage = 10;
	let page = $state(1);

	const first = $derived((page - 1) * perPage + 1);
	const last = $derived(Math.min(page * perPage, total));
</script>

<div class="flex w-full max-w-xl flex-wrap items-center justify-between gap-3">
	<p class="text-body text-ink-muted tabular-nums">{first}–{last} of {total} invoices</p>
	<Pagination.Root bind:page count={Math.ceil(total / perPage)} label="Invoice pages" />
</div>
