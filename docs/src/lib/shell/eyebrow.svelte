<script lang="ts">
	import { page } from '$app/state';
	import { pad, placeOf } from '$lib/nav';

	// The line over a page's title: its number in the sidebar and the section that lists it.
	const place = $derived(placeOf(page.url.pathname));
</script>

{#if place}
	<div class="doc-eyebrow">{pad(place.item.n)} — {place.group.label}</div>
{/if}
