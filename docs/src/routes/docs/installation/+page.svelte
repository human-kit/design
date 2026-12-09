<script lang="ts">
	import Eyebrow from '$lib/shell/eyebrow.svelte';
	import Heading from '$lib/shell/heading.svelte';
	import DocToolbar from '$lib/shell/doc-toolbar.svelte';
	import CliCommand from '$lib/components/cli-command.svelte';
	import CodeBlock from '$lib/components/code-block.svelte';
	import { config, subpathUsage, usage } from './snippets';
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
				It finds the CSS file that imports Tailwind: <code>src/routes/layout.css</code> in a project
				from <code>sv create</code>, <code>src/app.css</code> in an older one. It writes the theme
				beside it, to <code>human-kit-theme.css</code>, and adds one line after the import of
				Tailwind: <code>@import './human-kit-theme.css';</code>. Use <code>--css</code> for a different
				file.
			</li>
			<li>
				It installs <code>clsx</code>, <code>tailwind-merge</code>, <code>tailwind-variants</code>,
				<code>tw-animate-css</code> and the Geist fonts.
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
			with <code>$lib</code>, or both with <code>#lib</code> (below). The CLI writes the import paths
			of the copied files with these aliases.
		</p>
		<CodeBlock code={config} label="human-kit.json" />
	</section>

	<section>
		<Heading id="lib-alias" text="SvelteKit 3 and #lib" />
		<p>
			SvelteKit 3 imports <code>src/lib</code> as <code>#lib</code>, from the
			<code>imports</code> of <code>package.json</code>, and no longer knows <code>$lib</code>. When
			<code>package.json</code> maps <code>#lib/*</code>, <code>init</code> sets both aliases to
			<code>#lib</code>.
		</p>
		<p>
			A <code>#lib</code> import names the file: TypeScript and Vite add no extension and look up no
			<code>index</code>. The copied files are written that way, and the examples in these docs,
			which use <code>$lib</code>, change the same way:
		</p>
		<CodeBlock code={subpathUsage} label="Usage with #lib" />
	</section>
</article>
