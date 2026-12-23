<!-- eslint-disable svelte/no-navigation-without-resolve -- preview only, plain addresses -->
<script lang="ts">
	const parts = [
		{ slug: 'message-list', name: 'Message List', about: 'A chat that follows the last message' },
		{ slug: 'carousel', name: 'Carousel', about: 'Slides with dots, thumbnails and autoplay' },
		{ slug: 'tags-input', name: 'Tags Input', about: 'Tags typed into a field' },
		{ slug: 'navigation-menu', name: 'Navigation Menu', about: 'Site navigation with panels' },
		{ slug: 'menubar', name: 'Menubar', about: 'A row of menus' },
		{ slug: 'toolbar', name: 'Toolbar', about: 'A set of controls behind one Tab stop' },
		{ slug: 'scheduler', name: 'Scheduler', about: 'Day, week, month and agenda' },
		{ slug: 'gantt', name: 'Gantt', about: 'Tasks on a time scale' },
		{ slug: 'preview-card', name: 'Preview Card', about: 'What a link leads to' },
		{ slug: 'scroll-area', name: 'Scroll Area', about: 'A thin thumb over the content' },
		{ slug: 'meter', name: 'Meter', about: 'A measure in a known range' },
		{ slug: 'link', name: 'Link', about: 'Links in text' }
	];
</script>

<main class="mx-auto flex max-w-md flex-col gap-3 p-4">
	<h1 class="text-heading font-medium">New components</h1>
	<ul class="divide-line bg-surface flex flex-col divide-y rounded-xl shadow-sm">
		{#each parts as part (part.slug)}
			<li class="flex items-stretch">
				<a
					class="flex min-h-14 min-w-0 flex-1 flex-col justify-center px-3 py-2"
					href="/docs/components/{part.slug}"
				>
					<span class="text-ink">{part.name}</span>
					<span class="text-small text-ink-muted">{part.about}</span>
				</a>
				<a
					class="text-small text-ink-muted border-line flex min-w-16 items-center justify-center border-s px-3"
					href="/lab/new/{part.slug}"
					aria-label="{part.name}, full page">Full page</a
				>
			</li>
		{/each}
	</ul>
</main>
