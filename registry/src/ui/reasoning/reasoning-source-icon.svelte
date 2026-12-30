<script lang="ts">
	import Globe from '@lucide/svelte/icons/globe';

	let { src, class: className }: { src?: string; class?: string } = $props();

	let failed = $state(false);
</script>

<!-- The site's icon, or the globe when it has none or it does not load. Decoration: the domain
     beside it says the same. -->
{#if src && !failed}
	<img {src} alt="" class={className} loading="lazy" onerror={() => (failed = true)} />
{:else}
	<span class={className} aria-hidden="true"><Globe /></span>
{/if}
