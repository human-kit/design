<script lang="ts">
	import { defaultLabels, type Labels } from '@registry/lib/labels';
	import { add, layout, prop, reactive } from './snippets';
	import Eyebrow from '$lib/shell/eyebrow.svelte';
	import Heading from '$lib/shell/heading.svelte';
	import DocToolbar from '$lib/shell/doc-toolbar.svelte';
	import CliCommand from '$lib/components/cli-command.svelte';
	import CodeBlock from '$lib/components/code-block.svelte';
	import SpanishPreview from './spanish-preview.svelte';

	// A label that takes a value shows it as a placeholder: "Remove {name}".
	const placeholders: Partial<Record<keyof Labels, string>> = {
		removeFile: '{name}',
		page: '{page}',
		searchIn: '{list}',
		openBranch: '{title}',
		uploading: '{name}',
		retryUpload: '{name}'
	};

	const rows = Object.entries(defaultLabels).map(([key, value]) => {
		const arg = placeholders[key as keyof Labels];
		const text =
			typeof value === 'function' ? (value as (arg: string) => string)(arg ?? '') : value;
		return { key, text, takes: arg };
	});
</script>

<svelte:head>
	<title>Labels · human-kit design</title>
	<meta
		name="description"
		content="Set the words the components say on their own, once for the whole app."
	/>
</svelte:head>

<article class="doc-prose relative">
	<DocToolbar />
	<header>
		<Eyebrow />
		<h1>Labels</h1>
		<p>
			Some parts say words of their own: the name of a close button, the text of an empty list, what
			a screen reader hears beside a spinner. They are in English. Set them once for the whole app,
			in the language of your users.
		</p>
	</header>

	<section>
		<Heading id="add-the-labels" text="Add the labels" />
		<p>
			Every part that says a word of its own depends on <code>labels</code>, thus <code>add</code>
			copies it to <code>src/lib/labels.ts</code> with the first such part. To add it alone:
		</p>
		<CliCommand args={add} />
	</section>

	<section>
		<Heading id="set-them-once" text="Set them once" />
		<p>
			Call <code>provideLabels</code> in the root layout. Give only the labels you change: the rest stay
			in English. Every part under the layout reads them.
		</p>
		<CodeBlock code={layout} label="Labels in Spanish" lang="svelte" />
		<p>
			The labels travel in a Svelte context, not in a module variable. On the server one module
			serves every request, and a language set for one visitor would reach the next. A context
			belongs to one render.
		</p>
	</section>

	<section>
		<Heading id="in-one-part-of-the-page" text="In one part of the page" />
		<p>
			<code>provideLabels</code> covers the component that calls it and the ones below. A provider inside
			another changes only what it gives; the rest come from the one above. The parts below speak Spanish,
			the rest of this page does not.
		</p>
		<SpanishPreview />
	</section>

	<section>
		<Heading id="a-language-that-changes" text="A language that changes" />
		<p>
			Pass a function to follow a language picked at run time. It is read each time a label is, thus
			the parts follow a <code>$state</code> that it reads.
		</p>
		<CodeBlock code={reactive} label="A language picked at run time" lang="svelte" />
	</section>

	<section>
		<Heading id="one-part" text="One part" />
		<p>
			A prop on a part wins over the provider: <code>closeLabel</code>, <code>emptyText</code>,
			<code>previousLabel</code> and the others. Use it for a label that says more in one place.
		</p>
		<CodeBlock code={prop} label="A prop wins" lang="svelte" />
		<p>
			The dates, the time segments and the announcements of the primitives follow the locale of
			<code>LocaleProvider</code> from <code>@human-kit/ui</code>, not these labels.
		</p>
	</section>

	<section>
		<Heading id="every-label" text="Every label" />
		<div class="mt-4 overflow-x-auto">
			<table class="doc-stack">
				<thead>
					<tr>
						<th scope="col">Key</th>
						<th scope="col">English</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as { key, text, takes } (key)}
						<tr>
							<td><code>{key}{takes ? `(${takes.slice(1, -1)})` : ''}</code></td>
							<td>{text}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</article>
