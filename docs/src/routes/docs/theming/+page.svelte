<script lang="ts">
	import { override } from './snippets';
	import Eyebrow from '$lib/shell/eyebrow.svelte';
	import Heading from '$lib/shell/heading.svelte';
	import DocToolbar from '$lib/shell/doc-toolbar.svelte';
	import CodeBlock from '$lib/components/code-block.svelte';

	const tokens = [
		['canvas', 'The page.'],
		['surface / surface-muted', 'The box of a control or a card, and a quieter one.'],
		['overlay', 'What opens over the page: a popover, a menu, a dialog.'],
		['hover / selected', 'An item under the pointer, and the selected item.'],
		[
			'ink / ink-muted / ink-subtle',
			'The text, in three weights. Subtle is for placeholders and icons.'
		],
		['line / line-strong', 'Dividers and the edge of a region.'],
		['primary / primary-hover / on-primary', 'The main action, and its text.'],
		[
			'primary-soft / primary-line / primary-ink',
			'A quiet fill, a border and text in the primary colour.'
		],
		[
			'danger / success / warning / info',
			'The states. Each one has -soft, -line, -ink and -solid.'
		],
		[
			'tone-{gray, blue, cyan, teal, green, amber, orange, red, pink, violet}',
			'The palette for tags and charts, with the same four roles, plus -fill for an avatar and -tint, -tint-ink and -tint-dot for a badge.'
		],
		['ring', 'The focus ring.']
	];

	const pressTokens = [
		['--press-scale', 'How far a button shrinks while pressed: 0.97.'],
		[
			'--press-scale-sm / -lg / -icon',
			'The same for a small button, a large one and an icon alone: 0.96, 0.98 and 0.95, so each moves about as many pixels.'
		],
		['--press-in-duration / --ease-press-in', 'The press: 110ms on a strong ease-out.'],
		[
			'--press-release-duration / --ease-press-release',
			'The release: 300ms on a spring, a `linear()` curve.'
		]
	];
</script>

<svelte:head>
	<title>Theming · human-kit design</title>
	<meta name="description" content="Change the colors, the radius and the dark theme." />
</svelte:head>

<article class="doc-prose relative">
	<DocToolbar />
	<header>
		<Eyebrow />
		<h1>Theming</h1>
		<p>
			The components use semantic tokens. A token names the use of a color, not the color. Change a
			token, and all the components change.
		</p>
	</header>

	<section>
		<Heading id="tokens" text="Tokens" />
		<p>
			Each token is a CSS variable, and a Tailwind CSS utility: <code>--primary</code> gives
			<code>bg-primary</code>, <code>text-primary</code> and <code>border-primary</code>.
		</p>
		<div class="mt-4 overflow-x-auto">
			<table class="doc-stack">
				<thead>
					<tr>
						<th scope="col">Token</th>
						<th scope="col">Use</th>
					</tr>
				</thead>
				<tbody>
					{#each tokens as [name, use] (name)}
						<tr>
							<td><code>{name}</code></td>
							<td>{use}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<Heading id="change-a-token" text="Change a token" />
		<p>
			Write the new value in your CSS file, after the import of <code>human-kit-theme.css</code>.
			Give a value for the light theme and for the dark theme. Leave the theme file as it is, so
			<code>add theme</code> can bring it up to date.
		</p>
		<CodeBlock code={override} label="Token override" />
		<p>
			A plain <code>:root</code> rule is enough: your value holds under a mouse and under a finger,
			and inside a <code>data-density</code> subtree. On touch the light theme draws its own inks and
			primary a step apart, and only for the tokens you leave as they are.
		</p>
	</section>

	<section>
		<Heading id="dark-theme" text="Dark theme" />
		<p>
			The dark theme starts when an ancestor has the <code>dark</code> class. Put the class on the
			<code>html</code> element. The components have no <code>dark:</code> classes, because the tokens
			change.
		</p>
	</section>

	<section>
		<Heading id="contrast" text="Contrast" />
		<p>The default tokens obey WCAG 2.2 in the two themes:</p>
		<ul>
			<li>A text has a contrast of 4.5:1 or more on its surface.</li>
			<li>The focus ring has a contrast of 3:1 or more.</li>
		</ul>
		<p>When you change a token, check these pairs again.</p>
	</section>

	<section>
		<Heading id="press" text="Press" />
		<p>
			A button, a toggle, a segmented tab and a drawer's action shrink a little while pressed: in
			fast on a strong ease-out, back on a spring that runs a hair past its rest. The
			<code>press</code> utility draws it with CSS alone, so it works before the page hydrates. Rows,
			fields, checkboxes, switches, links and the toggles of a joined outline group do not move.
		</p>
		<p>
			The shrink is the finger's alone. A trigger whose menu, popover or sheet is open keeps its
			pressed fill at its full size, and a select drawn as a field never shrinks. A full-width
			button (<code>w-full</code> or <code>block</code>), as a stacked button of a footer, sinks its
			fill and its shadow but keeps its width, so its edges stay lined up with the fields around it.
			Full width on a phone only, give it back its press where it is not with
			<code>sm:[--press-full:initial]</code>.
		</p>
		<div class="mt-4 overflow-x-auto">
			<table class="doc-stack">
				<thead>
					<tr>
						<th scope="col">Token</th>
						<th scope="col">Use</th>
					</tr>
				</thead>
				<tbody>
					{#each pressTokens as [name, use] (name)}
						<tr>
							<td><code>{name}</code></td>
							<td>{use}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<Heading id="reduced-motion" text="Reduced motion" />
		<p>
			When the system asks for reduced motion, the overlays open and close with no animation, and a
			pressed button does not shrink.
		</p>
	</section>
</article>
