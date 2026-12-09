<script lang="ts">
	import Eyebrow from '$lib/shell/eyebrow.svelte';
	import Heading from '$lib/shell/heading.svelte';
	import DocToolbar from '$lib/shell/doc-toolbar.svelte';
	import CliCommand from '$lib/components/cli-command.svelte';
	import CodeBlock from '$lib/components/code-block.svelte';
	import { config, usage } from './snippets';
</script>

<svelte:head>
	<title>Installation · human-kit design</title>
	<meta name="description" content="Set up human-kit design in a SvelteKit project." />
</svelte:head>

<article class="doc-prose relative">
	<DocToolbar />
	<header>
		<Eyebrow />
		<h1>Installation</h1>
		<p>Set up the kit in a SvelteKit project. The project must use Svelte 5 and Tailwind CSS v4.</p>
	</header>

	<section>
		<Heading id="run-init" text="Run init" />
		<CliCommand args="init" />
		<p>The command does these steps:</p>
		<ul>
			<li>It writes <code>human-kit.json</code> at the root of the project.</li>
			<li>It writes the <code>cn()</code> helper to <code>src/lib/utils.ts</code>.</li>
			<li>
				It writes the theme to <code>src/human-kit-theme.css</code>, and adds one line to
				<code>src/app.css</code>, after the import of Tailwind:
				<code>@import './human-kit-theme.css';</code>. Use <code>--css</code> for a different file; the
				theme goes beside it.
			</li>
			<li>
				It installs <code>clsx</code>, <code>tailwind-merge</code> and <code>tw-animate-css</code>.
			</li>
		</ul>
		<p>
			No other line of your CSS file moves, and a second run changes nothing. A theme block that an
			older version pasted into the file is taken out, and the command prints each change it makes.
		</p>
	</section>

	<section>
		<Heading id="add-components" text="Add components" />
		<CliCommand args="add button dialog select" />
		<p>
			The command copies the files of each component and of the components that it needs. It does
			not replace a file that you changed. Use <code>--overwrite</code> to replace it.
		</p>
	</section>

	<section>
		<Heading id="use-them" text="Use them" />
		<CodeBlock code={usage} label="Usage" />
	</section>

	<section>
		<Heading id="configuration" text="Configuration" />
		<p>
			<code>human-kit.json</code> tells the CLI where to put the files. The two aliases must start
			with <code>$lib</code>. The CLI writes the import paths of the copied files with these
			aliases.
		</p>
		<CodeBlock code={config} label="human-kit.json" />
	</section>
</article>
