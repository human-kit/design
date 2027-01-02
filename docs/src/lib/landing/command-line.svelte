<script lang="ts">
	import Code from '$lib/components/code.svelte';
	import CopyButton from '$lib/components/copy-button.svelte';
	import { commandsOf, pm } from '$lib/package-manager.svelte';

	/**
	 * A command of the CLI on one line, in the box of a large field, so it stands beside a large
	 * button at its height. It follows the reader's package manager, as every command of the site
	 * does (`<html data-pm>`, see app.css): the picker is on the full block, further down. Its height
	 * and corner are the large control's tokens, so on touch it still matches the button (44). The
	 * copy button sits the same room inside it on three sides, its corner the box's less that room.
	 */
	let { args }: { args: string } = $props();

	const commands = $derived(commandsOf(args));
	const active = $derived(commands.find((command) => command.id === pm.value) ?? commands[0]);
</script>

<div
	class="bg-surface shadow-field touch:ps-3.5 touch:pe-1 corner-control flex h-(--control-height-lg) max-w-full min-w-0 items-center gap-2 rounded-(--control-radius) ps-2.5 pe-0.5"
>
	{#each commands as command (command.id)}
		<!-- A long line scrolls sideways; the line is in the tab order for a keyboard to do so. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre
			data-pm-panel={command.id}
			role="region"
			aria-label="The command that starts a project"
			tabindex="0"
			class="text-ink focus-visible:shadow-focus touch:text-[0.875rem] min-w-0 flex-1 [scrollbar-width:none] overflow-x-auto rounded-sm font-mono text-[0.8125rem] leading-5 whitespace-nowrap outline-hidden"><Code
				code={command.code}
				lang="bash"
			/></pre>
	{/each}
	<CopyButton
		text={active.code}
		class="touch:size-9 touch:rounded-[calc(var(--control-radius)-0.25rem*var(--corner-scale,1))] corner-control size-6.5 rounded-[calc(var(--control-radius)-2px*var(--corner-scale,1))]"
	/>
</div>
