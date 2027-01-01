<script lang="ts">
	import * as Alert from '@registry/ui/alert';
	import * as Button from '@registry/ui/button';
	import * as EmptyState from '@registry/ui/empty-state';
	import * as Reasoning from '@registry/ui/reasoning';
	import CalendarClock from '@lucide/svelte/icons/calendar-clock';
	import DialogDemo from '$lib/demos/dialog/basic.svelte';
	import DrawerDemo from '$lib/demos/drawer/basic.svelte';
	import DrawerBottom from '$lib/demos/drawer/bottom.svelte';
	import MenuDemo from '$lib/demos/menu/basic.svelte';
	import MenuView from '$lib/demos/menu/view-options.svelte';
	import PopoverDemo from '$lib/demos/popover/basic.svelte';
	import PreviewDemo from '$lib/demos/preview-card/basic.svelte';
	import ShimmerDemo from '$lib/demos/shimmer/basic.svelte';
	import ShimmerThinking from '$lib/demos/shimmer/thinking.svelte';
	import SpinnerDemo from '$lib/demos/spinner/basic.svelte';
	import ToastDemo from '$lib/demos/toast/basic.svelte';
	import TooltipDemo from '$lib/demos/tooltip/basic.svelte';
	import TooltipShortcut from '$lib/demos/tooltip/shortcut.svelte';
	import Looks from './looks.svelte';
	import Piece from './piece.svelte';
	import State from './state.svelte';

	const boxes = ['ghost', 'outline', 'filled'] as const;
	const endedAt = Date.UTC(2026, 11, 18, 13, 30, 12);
</script>

<Piece id="dialog" title="Dialog">
	<DialogDemo />
</Piece>

<Piece id="drawer" title="Drawer">
	<DrawerDemo />
	<DrawerBottom />
</Piece>

<Piece id="popover" title="Popover">
	<PopoverDemo />
</Piece>

<Piece id="preview-card" title="Preview card">
	<PreviewDemo />
</Piece>

<Piece id="tooltip" title="Tooltip">
	<TooltipDemo />
	<TooltipShortcut />
</Piece>

<Piece id="menu" title="Menu">
	<MenuDemo />
	<MenuView />
</Piece>

<Piece id="toast" title="Toast">
	<ToastDemo />
</Piece>

<Piece id="alert" title="Alert">
	<Looks looks={['outline', 'tint', 'bar'] as const} min="18rem">
		{#snippet children(variant)}
			{#each ['info', 'warning', 'danger', 'success'] as const as tone (tone)}
				<Alert.Root
					{variant}
					{tone}
					title="Consent form {tone}"
					onDismiss={() => {}}
					class="w-full"
				>
					The patient has not signed the consent for the frozen transfer.
					{#snippet actions()}
						<Button.Root size="sm" variant="outline">Send the form</Button.Root>
					{/snippet}
				</Alert.Root>
			{/each}
		{/snippet}
	</Looks>
</Piece>

<Piece id="empty-state" title="Empty state">
	<Looks looks={boxes} min="18rem">
		{#snippet children(variant)}
			<EmptyState.Root {variant} title="No transfers scheduled" class="w-full">
				Frozen transfers will appear here once a date is set.
				{#snippet icon()}<CalendarClock />{/snippet}
				{#snippet actions()}
					<Button.Root variant="outline">Schedule a transfer</Button.Root>
				{/snippet}
			</EmptyState.Root>
		{/snippet}
	</Looks>
</Piece>

<Piece id="reasoning" title="Reasoning">
	<Looks looks={boxes} min="18rem">
		{#snippet children(variant)}
			<State label="finished, open">
				<Reasoning.Root {variant} defaultOpen class="w-full">
					<Reasoning.Trigger startedAt={endedAt - 12_000} {endedAt} />
					<Reasoning.Content>
						<p>The patient asks to move Thursday's appointment. I checked both days.</p>
					</Reasoning.Content>
				</Reasoning.Root>
			</State>
		{/snippet}
	</Looks>
</Piece>

<Piece id="spinner" title="Spinner">
	<SpinnerDemo />
</Piece>

<Piece id="shimmer" title="Shimmer">
	<ShimmerDemo />
	<ShimmerThinking />
</Piece>
