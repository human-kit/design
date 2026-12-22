<script lang="ts">
	import { onMount } from 'svelte';
	import * as Toolbar from '@registry/ui/toolbar';
	import * as Button from '@registry/ui/button';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import Bold from '@lucide/svelte/icons/bold';
	import Italic from '@lucide/svelte/icons/italic';
	import Underline from '@lucide/svelte/icons/underline';
	import Left from '@lucide/svelte/icons/align-left';
	import Center from '@lucide/svelte/icons/align-center';
	import Highlighter from '@lucide/svelte/icons/highlighter';
	import Comment from '@lucide/svelte/icons/message-square-plus';
	import Undo from '@lucide/svelte/icons/undo-2';
	import Redo from '@lucide/svelte/icons/redo-2';
	import Printer from '@lucide/svelte/icons/printer';
	import Download from '@lucide/svelte/icons/download';
	import Share from '@lucide/svelte/icons/share';
	import Copy from '@lucide/svelte/icons/copy';
	import Trash from '@lucide/svelte/icons/trash-2';

	let hydrated = $state(false);
	// A phone has no room for the selection's tools and the paragraph's at once.
	let narrow = $state(false);
	onMount(() => {
		hydrated = true;
		// The panels are portaled to <body>: the glass flag goes on <html>.
		document.documentElement.dataset.material = 'glass';
		const query = matchMedia('(max-width: 639px)');
		const measure = () => (narrow = query.matches);
		measure();
		query.addEventListener('change', measure);
		return () => {
			query.removeEventListener('change', measure);
			delete document.documentElement.dataset.material;
		};
	});

	let style = $state<string[]>([]);
	let align = $state(['left']);
	let selected = $state(false);
	let last = $state('Saved');

	const actions: Toolbar.ToolbarAction[] = [
		{ label: 'Print', icon: Printer, onAction: () => (last = 'Sent to the printer') },
		{ label: 'Download', icon: Download, onAction: () => (last = 'Downloaded') },
		{ label: 'Share', icon: Share, onAction: () => (last = 'Link copied') },
		{ label: 'Duplicate', icon: Copy, onAction: () => (last = 'Duplicated') },
		{ label: 'Delete', icon: Trash, intent: 'danger', onAction: () => (last = 'Deleted') }
	];
	// On a phone the history has no room in the bar: it goes with the actions, to the menu at worst.
	const history: Toolbar.ToolbarAction[] = [
		{ label: 'Undo', icon: Undo, onAction: () => (last = 'Undone') },
		{ label: 'Redo', icon: Redo, onAction: () => (last = 'Redone') }
	];
	const shownActions = $derived(
		narrow ? [...actions.slice(0, -1), ...history, ...actions.slice(-1)] : actions
	);
</script>

<svelte:document
	onselectionchange={() => (selected = !!document.getSelection()?.toString().trim())}
/>

<main
	data-material="glass"
	class="text-body text-ink mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-4 px-4 pt-4 pb-32"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center justify-between gap-3">
		<a class="text-ink-muted py-1" href="/lab/new">← Reports</a>
		<span class="text-small text-ink-muted" aria-live="polite">{last}</span>
	</header>

	<article
		class="bg-surface flex flex-col gap-4 rounded-2xl p-5 text-[1.0625rem] leading-7 shadow-sm sm:p-10"
		style:text-align={align[0]}
		class:font-semibold={style.includes('bold')}
		class:italic={style.includes('italic')}
		class:underline={style.includes('underline')}
	>
		<div class="flex flex-col gap-1">
			<p class="text-small text-ink-muted">Embryology report · 18 December</p>
			<h1 class="text-2xl font-semibold tracking-tight">Camila Benítez</h1>
		</div>
		<p>
			Nine oocytes were retrieved, eight of them mature. Six fertilised normally after ICSI and were
			followed in the time-lapse incubator for five days.
		</p>
		<p>
			On day five there were three blastocysts. One, graded 4AA, was transferred the same morning
			and the other two were vitrified and stored.
		</p>
		<p>
			The transfer was easy and without bleeding. Progesterone continues until the blood test on the
			29th, when the next step is decided together.
		</p>
		<p class="text-ink-muted">Select a few words to mark them or leave a comment.</p>
	</article>

	<div
		class="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] flex justify-center px-3"
	>
		<Toolbar.Root variant="outline" aria-label="Report" class="pointer-events-auto">
			<Toolbar.Group aria-label="Selection" collapsed={!selected}>
				<Button.Root
					variant="ghost"
					size="icon"
					aria-label="Highlight"
					onpointerdown={(event: PointerEvent) => event.preventDefault()}
					onclick={() => (last = 'Highlighted')}><Highlighter /></Button.Root
				>
				<Button.Root
					variant="ghost"
					size="icon"
					aria-label="Comment"
					onpointerdown={(event: PointerEvent) => event.preventDefault()}
					onclick={() => (last = 'Comment added')}><Comment /></Button.Root
				>
				<Toolbar.Separator />
			</Toolbar.Group>
			<Toolbar.Group aria-label="History" class="max-sm:hidden">
				<Button.Root variant="ghost" size="icon" aria-label="Undo"><Undo /></Button.Root>
				<Button.Root variant="ghost" size="icon" aria-label="Redo"><Redo /></Button.Root>
			</Toolbar.Group>
			<ToggleGroup.Root
				selectionMode="multiple"
				size="icon"
				aria-label="Text style"
				bind:value={style}
			>
				<ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
				<ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
				<ToggleGroup.Item value="underline" aria-label="Underline"><Underline /></ToggleGroup.Item>
			</ToggleGroup.Root>
			<Toolbar.Separator />
			<Toolbar.Group pill aria-label="Alignment" collapsed={selected && narrow}>
				<ToggleGroup.Root
					selectionMode="single"
					disallowEmptySelection
					size="icon"
					aria-label="Align"
					bind:value={align}
				>
					<ToggleGroup.Item value="left" aria-label="Align left"><Left /></ToggleGroup.Item>
					<ToggleGroup.Item value="center" aria-label="Align centre"><Center /></ToggleGroup.Item>
				</ToggleGroup.Root>
				<Toolbar.Separator />
			</Toolbar.Group>
			<Toolbar.Actions actions={shownActions} />
		</Toolbar.Root>
	</div>
</main>
