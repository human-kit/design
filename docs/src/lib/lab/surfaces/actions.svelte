<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Toggle from '@registry/ui/toggle';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import * as Toolbar from '@registry/ui/toolbar';
	import Bold from '@lucide/svelte/icons/bold';
	import Italic from '@lucide/svelte/icons/italic';
	import Plus from '@lucide/svelte/icons/plus';
	import Printer from '@lucide/svelte/icons/printer';
	import Underline from '@lucide/svelte/icons/underline';
	import MorphDemo from '$lib/demos/morph/basic.svelte';
	import OverflowDemo from '$lib/demos/overflow-row/basic.svelte';
	import KbdDemo from '$lib/demos/kbd/basic.svelte';
	import KbdShortcut from '$lib/demos/kbd/shortcut.svelte';
	import Looks from './looks.svelte';
	import Piece from './piece.svelte';
	import State from './state.svelte';

	const buttons = ['default', 'outline', 'filled', 'ghost', 'link'] as const;
</script>

<Piece id="button" title="Button">
	<Looks looks={buttons} min="10rem">
		{#snippet children(variant)}
			<State label="rest">
				<Button.Root {variant}>Save patient</Button.Root>
				<Button.Root {variant} size="icon" aria-label="Add"><Plus /></Button.Root>
			</State>
			<State label="with an icon and a count">
				<Button.Root {variant} icon={Plus} count={3}>Add</Button.Root>
			</State>
			<State label="focused">
				<div data-focus-sim class="rounded-[var(--control-radius,0.5rem)]">
					<Button.Root {variant}>Save patient</Button.Root>
				</div>
			</State>
			<State label="danger">
				<Button.Root {variant} intent="danger">Delete</Button.Root>
			</State>
			<State label="pending">
				<Button.Root {variant} pending>Saving</Button.Root>
			</State>
			<State label="disabled">
				<Button.Root {variant} disabled>Save patient</Button.Root>
			</State>
		{/snippet}
	</Looks>
	<State label="sizes beside each other">
		<Button.Root size="sm">Small</Button.Root>
		<Button.Root size="sm" variant="outline">Small</Button.Root>
		<Button.Root>Default</Button.Root>
		<Button.Root variant="filled">Default</Button.Root>
		<Button.Root size="lg">Large</Button.Root>
		<Button.Root size="lg" variant="outline">Large</Button.Root>
	</State>
</Piece>

<Piece id="toggle" title="Toggle">
	<Looks looks={['ghost', 'outline'] as const}>
		{#snippet children(variant)}
			<State label="off and on">
				<Toggle.Root {variant} size="icon" aria-label="Bold, {variant}"><Bold /></Toggle.Root>
				<Toggle.Root {variant} defaultSelected>Favourite</Toggle.Root>
			</State>
			<State label="focused">
				<div data-focus-sim class="rounded-[var(--control-radius,0.5rem)]">
					<Toggle.Root {variant}>Favourite</Toggle.Root>
				</div>
			</State>
			<State label="disabled">
				<Toggle.Root {variant} disabled>Off</Toggle.Root>
				<Toggle.Root {variant} disabled defaultSelected>On</Toggle.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="toggle-group" title="Toggle group">
	<Looks looks={['ghost', 'outline', 'segment'] as const}>
		{#snippet children(variant)}
			<State label="one chosen">
				<ToggleGroup.Root
					{variant}
					selectionMode="single"
					defaultValue={['week']}
					aria-label="View, {variant}"
				>
					<ToggleGroup.Item value="day">Day</ToggleGroup.Item>
					<ToggleGroup.Item value="week">Week</ToggleGroup.Item>
					<ToggleGroup.Item value="month">Month</ToggleGroup.Item>
				</ToggleGroup.Root>
			</State>
			<State label="several chosen">
				<ToggleGroup.Root
					{variant}
					size="icon"
					selectionMode="multiple"
					defaultValue={['bold', 'italic']}
					aria-label="Text style, {variant}"
				>
					<ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
					<ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
					<ToggleGroup.Item value="underline" aria-label="Underline"><Underline /></ToggleGroup.Item
					>
				</ToggleGroup.Root>
			</State>
			<State label="disabled">
				<ToggleGroup.Root {variant} disabled defaultValue={['day']} aria-label="Off, {variant}">
					<ToggleGroup.Item value="day">Day</ToggleGroup.Item>
					<ToggleGroup.Item value="week">Week</ToggleGroup.Item>
				</ToggleGroup.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="toolbar" title="Toolbar">
	<Looks looks={['ghost', 'outline', 'filled'] as const}>
		{#snippet children(variant)}
			<State label="rest">
				<Toolbar.Root {variant} aria-label="Report, {variant}">
					<ToggleGroup.Root
						selectionMode="multiple"
						size="icon"
						defaultValue={['bold']}
						aria-label="Text style"
					>
						<ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
						<ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
					</ToggleGroup.Root>
					<Toolbar.Separator />
					<Button.Root variant="ghost" size="icon" aria-label="Print"><Printer /></Button.Root>
					<Button.Root variant="ghost">Share</Button.Root>
				</Toolbar.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="overflow-row" title="Overflow row">
	<OverflowDemo />
</Piece>

<Piece id="morph" title="Morph">
	<MorphDemo />
</Piece>

<Piece id="kbd" title="Kbd">
	<KbdDemo />
	<KbdShortcut />
</Piece>
