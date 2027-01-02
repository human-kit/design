<!--
	A fixture for the end-to-end tests, not a page of the docs: a composer of every size and every
	boxed look, its toolbar above or below, to measure the buttons in its corners.
-->
<script lang="ts">
	import * as Composer from '@registry/ui/composer';

	const sizes = ['sm', 'default', 'lg'] as const;
	const looks = ['filled', 'default', 'outline', 'ghost'] as const;
	const places = ['bottom', 'top'] as const;
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="bg-canvas grid gap-3 p-4">
	{#each sizes as size (size)}
		{#each looks as look (look)}
			{#each places as place (place)}
				<div data-corners-of="{size} {look}, toolbar {place}">
					<Composer.Root {size} variant={look} placeholder="Message">
						{#if place === 'top'}
							<Composer.Toolbar><Composer.Formats /></Composer.Toolbar>
						{/if}
						<Composer.Content aria-label="Message, {size} {look} {place}" />
						<Composer.Bar>
							{#if place === 'bottom'}
								<Composer.Toolbar><Composer.Formats /></Composer.Toolbar>
							{/if}
							<Composer.Actions><Composer.Send /></Composer.Actions>
						</Composer.Bar>
					</Composer.Root>
				</div>
			{/each}
		{/each}
	{/each}
</main>
