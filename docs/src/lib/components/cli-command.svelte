<script lang="ts">
	import { Tabs } from '@human-kit/ui/tabs';
	import { buttonVariants } from '@registry/ui/button';
	import { commandsOf, pm, persistPm } from '$lib/package-manager.svelte';
	import Code from './code.svelte';
	import CopyButton from './copy-button.svelte';
	import { Indicator } from '$lib/shell/indicator.svelte';

	/** A command of the CLI, as each package manager runs it: `add button` gives four lines. */
	let { args }: { args: string } = $props();

	const commands = $derived(commandsOf(args));
	const active = $derived(commands.find((c) => c.id === pm.value) ?? commands[0]);

	// The panels are our own and all in the page: the one shown follows `<html data-pm>` in CSS,
	// which the first paint already has. A panel of the primitive is `hidden` until hydration,
	// and the server's pick, pnpm, would flash. The ids follow the primitive's, thus each tab's
	// `aria-controls` finds its panel.
	const uid = $props.id();
	const tabId = (id: string) => `${uid}-tab-string-${id}`;
	const panelId = (id: string) => `${uid}-panel-string-${id}`;

	$effect(persistPm);

	// The picked chip's fill slides from the last one to the new one, as the sidebar's mark does.
	const indicator = new Indicator(() => `[data-pm-tab="${pm.value}"]`);
	let list = $state<HTMLElement | null>(null);
	$effect(() => (list ? indicator.attach(list) : undefined));
	$effect(() => {
		void pm.value;
		indicator.measure();
	});
</script>

<Tabs.Root
	id={uid}
	bind:value={pm.value}
	class="doc-block bg-block overflow-hidden rounded-[var(--panel-radius,0.75rem)]"
>
	<!-- The chips and the copy button sit 4px from the edges, so their corners run parallel to the
	     block's, which is a panel's; the command starts where the labels of the chips do, and its letters
	     stand as far from the bottom edge as from the left. -->
	<div class="flex items-center gap-1 px-1 pt-1">
		<!-- Until the fill has measured, the picked chip draws itself (app.css); then the fill does. -->
		<div class="relative isolate" bind:this={list} data-pm-sliding={indicator.settled || undefined}>
			<span
				aria-hidden="true"
				class="bg-hover corner-control pointer-events-none absolute top-0 left-0 -z-10 rounded-[var(--control-radius,0.5rem)] {indicator.moving
					? 'transition-[transform,width] duration-250 ease-(--ease-move) motion-reduce:transition-none'
					: ''}"
				style={indicator.style}
			></span>
			<Tabs.List aria-label="Package manager" class="flex items-center gap-0.5">
				{#each commands as c (c.id)}
					<!-- The picked one is drawn from `<html data-pm>` too (app.css), not from the
				     primitive's state, which the server sets to pnpm. -->
					<Tabs.Tab
						value={c.id}
						data-pm-tab={c.id}
						class={buttonVariants({ variant: 'ghost', size: 'sm', class: 'font-mono' })}
					>
						{c.id}
					</Tabs.Tab>
				{/each}
			</Tabs.List>
		</div>
		<CopyButton text={active.code} class="ms-auto" />
	</div>
	{#each commands as c (c.id)}
		<!-- A long line scrolls sideways; the panel is in the tab order for a keyboard to do so. -->
		<div
			role="tabpanel"
			id={panelId(c.id)}
			aria-labelledby={tabId(c.id)}
			data-pm-panel={c.id}
			tabindex="0"
			class="focus-visible:shadow-focus-inset overflow-x-auto outline-hidden"
		>
			<pre class="text-ink px-2.5 pt-1.5 pb-2.5 font-mono text-[0.8125rem] leading-5"><Code
					code={c.code}
					lang="bash"
				/></pre>
		</div>
	{/each}
</Tabs.Root>
