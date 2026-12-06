<script lang="ts">
	import Code from '$lib/components/code.svelte';
	import CopyButton from '$lib/components/copy-button.svelte';
	import { commandsOf, pm } from '$lib/package-manager.svelte';

	/**
	 * A command of the CLI on one line, in the box of a large field, so it stands beside a large
	 * button at its height. It follows the reader's package manager, as every command of the site
	 * does (`<html data-pm>`, see app.css): the picker is on the full block, further down.
	 */
	let { args }: { args: string } = $props();

	const commands = $derived(commandsOf(args));
	const active = $derived(commands.find((command) => command.id === pm.value) ?? commands[0]);
</script>

<div
	class="bg-surface shadow-field flex h-7.5 max-w-full min-w-0 items-center gap-2 rounded-lg ps-2.5 pe-0.5"
>
	{#each commands as command (command.id)}
		<!-- A long line scrolls sideways; the line is in the tab order for a keyboard to do so. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre
			data-pm-panel={command.id}
			role="region"
			aria-label="The command that starts a project"
			tabindex="0"
			class="text-ink focus-visible:shadow-focus min-w-0 flex-1 [scrollbar-width:none] overflow-x-auto rounded-sm font-mono text-[0.8125rem] leading-5 whitespace-nowrap outline-hidden"><Code
				code={command.code}
				lang="bash"
			/></pre>
	{/each}
	<CopyButton text={active.code} class="size-6.5 rounded-[calc(var(--radius-lg)-2px)]" />
</div>
