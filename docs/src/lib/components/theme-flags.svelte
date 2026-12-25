<script lang="ts">
	import * as Popover from '@registry/ui/popover';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import Shapes from '@lucide/svelte/icons/shapes';
	import { onMount } from 'svelte';
	import { glassLook } from '$lib/glass-look.svelte';
	import {
		glassLooks,
		readLook,
		readScope,
		scopes,
		themeFlags,
		writeLook,
		writeScope,
		type FlagScope,
		type GlassLook
	} from '$lib/theme-flags';

	/** `panel` draws the switches in place, for the theming guide; the header opens them. */
	let { panel = false }: { panel?: boolean } = $props();

	// The server cannot know the stored flags (app.html sets them before the first paint), thus
	// the switches read them on mount. The header's are in a popover, closed until then.
	let picked = $state<Record<string, FlagScope>>({ shape: 'off', corners: 'off', material: 'off' });

	onMount(() => {
		picked = Object.fromEntries(themeFlags.map((flag) => [flag.name, readScope(flag)]));
		glassLook.value = readLook();
	});

	function pickLook(look: GlassLook | undefined) {
		if (!look) return;
		glassLook.value = look;
		writeLook(look);
	}

	function pick(name: string, scope: FlagScope | undefined) {
		const flag = themeFlags.find((each) => each.name === name);
		if (!flag || !scope) return;
		picked[name] = scope;
		writeScope(flag, scope);
	}
</script>

{#snippet switches()}
	<div class="flex flex-col gap-3" data-theme-flags>
		{#each themeFlags as flag (flag.name)}
			<div class="flex flex-col gap-1.5">
				<span class="text-small text-ink-muted" id="theme-flag-{flag.name}{panel ? '-panel' : ''}">
					{flag.label}: {flag.on.toLowerCase()}
				</span>
				<ToggleGroup.Root
					variant="segment"
					size="sm"
					selectionMode="single"
					disallowEmptySelection
					aria-labelledby="theme-flag-{flag.name}{panel ? '-panel' : ''}"
					value={[picked[flag.name]]}
					onChange={(value) => pick(flag.name, value[0] as FlagScope | undefined)}
					data-flag={flag.name}
				>
					{#each scopes as scope (scope.value)}
						<ToggleGroup.Item value={scope.value} class="flex-1">{scope.label}</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
			</div>
		{/each}
		{#if picked.material !== 'off'}
			<div class="flex flex-col gap-1.5">
				<span class="text-small text-ink-muted" id="theme-flag-look{panel ? '-panel' : ''}">
					Glass look
				</span>
				<ToggleGroup.Root
					variant="segment"
					size="sm"
					selectionMode="single"
					disallowEmptySelection
					aria-labelledby="theme-flag-look{panel ? '-panel' : ''}"
					value={[glassLook.value]}
					onChange={(value) => pickLook(value[0] as GlassLook | undefined)}
					data-flag="glass"
				>
					{#each glassLooks as look (look.value)}
						<ToggleGroup.Item value={look.value} class="flex-1">{look.label}</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
			</div>
		{/if}
	</div>
{/snippet}

{#if panel}
	{@render switches()}
{:else}
	<Popover.Root>
		<Popover.Trigger variant="ghost" size="icon" aria-label="Theme flags">
			<Shapes aria-hidden="true" />
		</Popover.Trigger>
		<Popover.Content placement="bottom-end" class="w-76">
			<Popover.Header>
				<Popover.Title>Theme flags</Popover.Title>
				<Popover.Description>On always, on touch only or under a mouse only.</Popover.Description>
			</Popover.Header>
			{@render switches()}
		</Popover.Content>
	</Popover.Root>
{/if}
