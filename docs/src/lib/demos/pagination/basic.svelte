<script lang="ts">
	import * as Pagination from '@registry/ui/pagination';

	let page = $state(4);
</script>

<Pagination.Root bind:page count={24} />
