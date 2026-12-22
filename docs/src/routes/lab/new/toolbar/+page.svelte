<script lang="ts">
	import { onMount } from 'svelte';
	import * as Toolbar from '@registry/ui/toolbar';
	import * as Button from '@registry/ui/button';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import Bold from '@lucide/svelte/icons/bold';
	import Italic from '@lucide/svelte/icons/italic';
	import Underline from '@lucide/svelte/icons/underline';
	import Undo from '@lucide/svelte/icons/undo-2';
	import Redo from '@lucide/svelte/icons/redo-2';

	let last = $state('');

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Toolbar</h1>
	</header>
	<p class="text-small text-ink-muted">Tab reaches the bar once, the arrows move inside it.</p>
	<Toolbar.Root variant="outline" aria-label="Report">
		<Toolbar.Group aria-label="History">
			<Button.Root variant="ghost" size="icon" aria-label="Undo" onclick={() => (last = 'Undo')}
				><Undo /></Button.Root
			>
			<Button.Root variant="ghost" size="icon" aria-label="Redo" onclick={() => (last = 'Redo')}
				><Redo /></Button.Root
			>
		</Toolbar.Group>
		<Toolbar.Separator />
		<ToggleGroup.Root selectionMode="multiple" size="icon" aria-label="Text style">
			<ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
			<ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
			<ToggleGroup.Item value="underline" aria-label="Underline"><Underline /></ToggleGroup.Item>
		</ToggleGroup.Root>
		<Toolbar.Separator />
		<Button.Root variant="ghost" onclick={() => (last = 'Signed')}>Sign report</Button.Root>
	</Toolbar.Root>
	<p class="text-small text-ink-muted" aria-live="polite">{last}</p>
</main>
