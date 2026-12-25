<script lang="ts">
	import { resolve } from '$app/paths';
	import Eyebrow from '$lib/shell/eyebrow.svelte';
	import Heading from '$lib/shell/heading.svelte';
	import DocToolbar from '$lib/shell/doc-toolbar.svelte';
	import CliCommand from '$lib/components/cli-command.svelte';
	import CodeBlock from '$lib/components/code-block.svelte';
	import {
		config,
		ownFont,
		recipeUsage,
		subpathImports,
		subpathUsage,
		usage,
		viewport
	} from './snippets';
	import { flagsCss, flagsHtml } from '../theming/snippets';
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
				It writes the Geist faces to <code>human-kit-font.css</code>, beside the theme, and imports
				it on the next line: <code>@import './human-kit-font.css';</code>.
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
		<p>
			<code>init</code> leaves <code>src/app.html</code> alone. For a phone, give its viewport tag
			<code>viewport-fit=cover</code> and <code>interactive-widget=resizes-content</code>: the
			drawer then clears the notch and the home bar, and on Android an overlay with a text field
			fits above the keyboard before the page has hydrated.
			<a href="{resolve('/docs/touch')}#on-screen-keyboard">Touch</a> tells why.
		</p>
		<CodeBlock code={viewport} label="src/app.html" lang="svelte" />
	</section>

	<section>
		<Heading id="theme-flags" text="Theme flags" />
		<p>
			The kit starts with round corners and solid surfaces. To start it pill, squircle or glass, put
			the flags on the <code>html</code> tag of <code>src/app.html</code>, beside the viewport tag:
			they are in the server's first paint, with no script. With glass on,
			<code>data-glass="liquid"</code> or <code>data-glass="frosted"</code> picks another look than Material.
		</p>
		<CodeBlock code={flagsHtml} label="src/app.html" lang="svelte" />
		<p>
			Or set them in CSS alone, after the import of the theme. <code>init</code> writes neither: the
			flags are yours, and <code>add theme</code> never touches them.
			<a href="{resolve('/docs/theming')}#theme-flags">Theming</a> shows each one.
		</p>
		<CodeBlock code={flagsCss} label="src/app.css" lang="css" />
	</section>

	<section>
		<Heading id="font" text="Another typeface" />
		<p>
			The theme names Geist first in <code>--font-sans</code> and <code>--font-mono</code>, and
			<code>human-kit-font.css</code> loads it: about 150 KB of fonts. A site with a typeface of its own
			leaves it out:
		</p>
		<CliCommand args="init --no-font" />
		<p>
			The command writes <code>"font": false</code> to <code>human-kit.json</code>, so the next run
			keeps it out, and installs no font package. On a project that has the font, it removes the
			import and the file, and prints the command that uninstalls the packages. Then set your face
			after the import of the theme:
		</p>
		<CodeBlock code={ownFont} label="src/app.css" lang="css" />
		<p>
			<code>init --font</code> puts Geist back. A project from 0.2.0 had the faces inside
			<code>human-kit-theme.css</code>: <code>init</code> moves them to their own file, with or
			without <code>--no-font</code>.
		</p>
	</section>

	<section>
		<Heading id="add-components" text="Add components" />
		<CliCommand args="add button dialog select" />
		<p>
			The command copies the files of each component and of the components that it needs. It records
			a hash of each file in <code>human-kit-lock.json</code>: commit it with
			<code>human-kit.json</code>.
		</p>
	</section>

	<section>
		<Heading id="updates-and-local-edits" text="Updates and local edits" />
		<p>
			Run <code>add</code> again to bring a component up to date. A file still as the CLI wrote it takes
			the new version. A file you changed is kept, with a warning and the command that replaces it.
		</p>
		<ul>
			<li>
				<code>--overwrite</code> replaces the files of the components you name, even with your
				edits. The shared files they pull in, such as <code>lib/control.ts</code>,
				<code>lib/floating.ts</code> or the theme, are still kept when you changed them.
			</li>
			<li>
				<code>--force</code> replaces every file that differs from the registry, your edits too.
			</li>
		</ul>
		<CliCommand args="add menu --overwrite" />
		<p>
			A project set up with 0.3.0 or older has no hashes yet: a file that differs from the registry
			is kept there too, until you check it and run <code>--force</code>.
		</p>
		<p>
			Commit before <code>--force</code>, then read <code>git diff</code> and put back what you need.
			Better, keep app-specific changes out of the kit's files: pass a class to the component, or wrap
			it in a component of your own. Then an update never has to choose between your change and the registry's.
		</p>
	</section>

	<section>
		<Heading id="use-them" text="Use them" />
		<CodeBlock code={usage} label="Usage" />
		<p>
			The classes of a part come from its recipe, in a file of its own beside it:
			<code>search-field/search-field-variants.ts</code> holds <code>searchFieldVariants</code>. The
			folder's index exports it too, but in development that loads the component with it. When you
			need only the classes, import the recipe's file:
		</p>
		<CodeBlock code={recipeUsage} label="A recipe alone" />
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
			A <code>#lib</code> import resolves by Node's rules: no extension and no <code>index</code>
			added. Vite finds a folder anyway, TypeScript does not, so <code>init</code> also gives
			<code>#lib/*</code> two fallbacks in <code>package.json</code>, the file's <code>.js</code>
			and the folder's <code>index.js</code>, each read as its <code>.ts</code>. The examples in
			these docs, which use <code>$lib</code>, then need only <code>#lib</code> in its place:
		</p>
		<CodeBlock code={subpathImports} label="package.json" />
		<CodeBlock code={subpathUsage} label="Usage with #lib" />
	</section>
</article>
