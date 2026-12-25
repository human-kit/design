<!--
	A lab, not a page of the docs: the short list of what is waiting to be tried on a phone.
-->
<script lang="ts">
	import { resolve } from '$app/paths';

	const items = [
		{
			title: 'Submenus',
			path: '/lab/submenu-push',
			ask: 'Open a menu and go into a submenu and back. Try the insides (fade is the default), the rows (quick is the default) and the speeds (300 ms is the default), and say which you want.'
		},
		{
			title: 'Glass looks',
			path: '/lab/glass',
			ask: 'Switch between Material, Liquid and Frosted. Open menus, selects and sheets, in light and dark.'
		},
		{
			title: 'Toasts: bottom or top',
			path: '/lab/glass',
			ask: 'Pick Bottom or Top at "Toasts appear at the". Open a sheet with buttons at the bottom and raise a toast. At the top, swipe up to dismiss it.'
		},
		{
			title: 'Small screens and large text',
			path: '/lab/small-screens',
			ask: 'Open it on a narrow phone, or make the text size much bigger. Check the colour picker, the date range, the dialog buttons and the calendar.'
		}
	] as const;
</script>

<svelte:head>
	<title>Things to try</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="mx-auto flex min-h-dvh max-w-xl flex-col gap-3 p-4" data-hydrated>
	<h1 class="text-title text-ink font-medium">Things to try</h1>
	<ul class="flex flex-col gap-2">
		{#each items as item (item.title)}
			<li>
				<a
					href={resolve(item.path)}
					class="bg-surface shadow-control flex flex-col gap-1 rounded-xl p-3"
				>
					<span class="text-body text-ink font-medium">{item.title}</span>
					<span class="text-small text-ink-muted">{item.ask}</span>
				</a>
			</li>
		{/each}
	</ul>
</main>
