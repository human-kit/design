<script lang="ts">
	import { resolve } from '$app/paths';
	import { glassLook } from '$lib/glass-look.svelte';
	import { flagsCss, flagsHtml, flagsSubtree, lookCss, lookHtml, override } from './snippets';
	import Eyebrow from '$lib/shell/eyebrow.svelte';
	import Heading from '$lib/shell/heading.svelte';
	import DocToolbar from '$lib/shell/doc-toolbar.svelte';
	import CodeBlock from '$lib/components/code-block.svelte';
	import ThemeFlags from '$lib/components/theme-flags.svelte';
	import ThemeFlagsCompare from '$lib/components/theme-flags-compare.svelte';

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

	const flags = [
		[
			'data-shape="pill"',
			'Buttons, fields, toggles, segmented and toggle groups, badges, kbd, the select trigger, the search and the number field: fully round. What sits inside a pill is a pill too. Panels, cards and dialogs grow their corner to half a row and its room (16px, 22px on touch), so a one-line row inside them is a pill, concentric with the panel. A taller row, a card and a text area stop at that corner, never a stadium.'
		],
		[
			'data-corners="squircle"',
			'Every rounded box takes a superellipse corner, `corner-shape: superellipse(1.7)`, scaled to cut as deep as the round one it replaces. A pill stays a true pill. Browsers without `corner-shape` keep round corners.'
		],
		[
			'data-material="glass"',
			'Menus, popovers, select and combobox lists, dialogs, drawers, tooltips, toasts and the command palette turn to glass: they keep part of their fill, blur what is behind and catch light along the rim. Pages, cards, scrollers and rows never do.'
		],
		[
			'data-glass="liquid"',
			'The look of the glass, `material` when absent. `liquid` or `frosted` pick another. It does nothing while glass is off.'
		]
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
	</section>

	<section>
		<Heading id="theme-flags" text="Theme flags" />
		<p>
			Three switches change the whole kit at once: the shape of the controls, the shape of every
			corner and the material of what floats. They are attributes, set on <code>html</code> or on
			any element, and CSS does the rest: no script, nothing to render, and the server's HTML
			already carries them, so a page never shows the default shape first. Off, a flag costs
			nothing. Overlays (menus, popovers, lists, dialogs, drawers, tooltips, toasts) open at the end
			of <code>body</code>, so they take the flags of <code>html</code>: set there what they should
			follow.
		</p>
		<div class="mt-4 overflow-x-auto">
			<table class="doc-stack">
				<thead>
					<tr>
						<th scope="col">Flag</th>
						<th scope="col">What changes</th>
					</tr>
				</thead>
				<tbody>
					{#each flags as [name, use] (name)}
						<tr>
							<td><code>{name}</code></td>
							<!-- The odd parts between backticks are code. -->
							<td
								>{#each use.split('`') as part, index (index)}{#if index % 2}<code>{part}</code
										>{:else}{part}{/if}{/each}</td
							>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<div class="doc-block mt-4 rounded-xl p-4 shadow-xs">
			<ThemeFlagsCompare />
		</div>
		<p>
			Try them on this site: the switches below, also in the header, set the flags on the whole page
			and keep them for the next visit.
		</p>
		<div class="doc-block mt-4 max-w-96 rounded-xl p-4 shadow-xs">
			<ThemeFlags panel />
		</div>
		<CodeBlock
			code={lookHtml(glassLook.value)}
			label="Glass on, in the look picked"
			lang="svelte"
		/>
	</section>

	<section>
		<Heading id="flag-scope" text="Touch or desktop only" />
		<p>
			Each flag can hold on one density only, written as a Tailwind variant:
			<code>touch:pill</code> is pill on a phone and a tablet, <code>desktop:pill</code> under a
			mouse. The density is the kit's own (<a href={resolve('/docs/touch')}>Touch</a>): a coarse
			pointer, or
			<code>data-density</code> on an ancestor. No width breakpoint is involved, thus a phone held sideways
			stays on touch.
		</p>
		<CodeBlock code={flagsHtml} label="src/app.html" lang="svelte" />
		<p>
			Each flag is two switches underneath, one per density. A project that keeps its HTML as it is
			sets them in CSS, after the import of the theme:
		</p>
		<CodeBlock code={flagsCss} label="src/app.css" lang="css" />
		<p>
			The nearest flag wins, so a subtree can take one of its own, or step back to the default with <code
				>default</code
			>. A floating part opens in a portal at the end of the page, thus it follows the flags of
			<code>html</code>, not of the subtree that opened it.
		</p>
		<CodeBlock code={flagsSubtree} label="Opt out" lang="svelte" />
	</section>

	<section>
		<Heading id="corners-math" text="Squircle corners" />
		<p>
			A superellipse corner of the same radius as a round one cuts less of its box: along the
			diagonal it stays <code>1 − 2^(−1/n)</code> of its radius in, against
			<code>1 − 2^(−1/2)</code> for a circle. The theme scales every radius by the ratio,
			<code>--corner-scale</code> (1.52 for <code>superellipse(1.7)</code>), so the flag changes how
			a corner reads, not how big it is. 1.7 matches the span of Apple's continuous corner; the full
			<code>squircle</code> needs a scale of 1.84 and turns most controls into lozenges.
		</p>
		<p>
			Nested corners stay concentric with the scale in the rule: inner = outer − scale × inset. The
			theme's derived radii and the recipes' inner corners apply it, and the end-to-end test that
			checks every nested corner of the docs takes each corner back to the round radius it stands
			for before it measures. Set <code>--squircle-k</code> for another superellipse: the scale follows.
		</p>
		<p>
			A superellipse is drawn as a path, where a round corner is a primitive: it costs more to
			raster. That is paid once, when a part first comes into view, unless the page scrolls in a box
			with no background of its own: at 1x the browser does not composite such a scroller, and draws
			all it shows again on every frame of a scroll. Give the scroller an opaque background, and it
			scrolls as a layer.
		</p>
	</section>

	<section>
		<Heading id="glass" text="Glass" />
		<p>
			Glass is for what floats over the page, and only that: a blur repaints all it covers, so it
			never goes on a page, a card, a scroller or a row. The rest is kept cheap too:
		</p>
		<ul>
			<li>
				<strong>Material</strong>, the default: a wide blur and vivid colour, as a system sheet. 72%
				of the surface in light, 72% in dark, so words behind never show through.
			</li>
			<li>
				<strong>Liquid</strong>: thin and nearly clear, with light caught on two opposite corners of
				its edge. It keeps 52% in light and 42% in dark, behind a 5px blur.
			</li>
			<li>
				<strong>Frosted</strong>: milky and calm, 82% of the surface. The most legible of the three.
			</li>
		</ul>
		<p>
			Set <code>data-glass="liquid"</code> or <code>data-glass="frosted"</code> beside the material
			flag, on <code>html</code> or on any element. A floating part opens at the end of the page,
			thus it takes the look of <code>html</code>. Each look is only values, so any of them can be
			set again:
			<code>--glass-tint</code>, <code>--glass-opacity</code>, <code>--glass-filter</code>,
			<code>--glass-rim</code>, <code>--glass-edge</code>, <code>--glass-sheen</code> and the words
			on the pane, <code>--glass-ink-muted</code>, <code>-subtle</code>, <code>-danger</code> and
			<code>-primary</code>. A button or a field on the pane takes part of its fill, set by
			<code>--glass-control</code>, <code>-hover</code> and <code>-pressed</code>.
		</p>
		<CodeBlock code={lookCss} label="src/app.css" lang="css" />
		<p>
			Every surface in sight is the same glass, one over another too: a list in a dialog, a submenu
			beside its menu, each toast of an open stack. Each blur repaints all it covers on every frame
			that something moves under it, so keep glass on what floats. The toasts behind a collapsed
			stack are cut to the strip that shows.
		</p>
		<p>
			Glass falls back to the solid surface in a browser without <code>backdrop-filter</code>, when
			the system asks for reduced transparency, and in forced colours (Windows high contrast).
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
