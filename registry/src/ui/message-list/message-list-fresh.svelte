<script lang="ts">
	import { setFresh } from './fresh';
	import type { Snippet } from 'svelte';

	// Holds, for one row, whether its message had just arrived when the row was made.
	let { fresh, children }: { fresh: boolean; children: Snippet } = $props();

	// svelte-ignore state_referenced_locally
	setFresh(fresh);
</script>

{@render children()}
