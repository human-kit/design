<script lang="ts">
	import { force, own, step, viewport, virtual } from './snippets';
	import Eyebrow from '$lib/shell/eyebrow.svelte';
	import Heading from '$lib/shell/heading.svelte';
	import DocToolbar from '$lib/shell/doc-toolbar.svelte';
	import CodeBlock from '$lib/components/code-block.svelte';

	// The family, its height under a mouse, and on a touch device.
	const scale = [
		[
			'Text fields: Input, Textarea, Number Field, Search Field, Combobox, Date and Time Picker',
			'24 · 26 · 30',
			'36 · 40 · 44, 16px type'
		],
		['Pin Input cell', '28 · 36 · 44', '44, 20px digits'],
		['Button, Toggle, Toggle Group, segmented Tabs', '24 · 26 · 30', '36 · 40 · 44'],
		['A button with an icon alone', '24 · 26 · 30 square', '36 · 40 · 44 square'],
		['Line Tabs', '36', '44'],
		['A row of Menu, Select, Listbox, Combobox, Autocomplete, Tree, Transfer List', '24', '44'],
		['Checkbox, Radio, Switch', 'their own size', 'the same look, a 44px target'],
		['A labelled Checkbox, Radio or Switch', 'its line', 'a 44px row, all of it a target'],
		['Slider', '16px thumb', '24px thumb, 44px track and target'],
		['Rating', 'a star', 'each star a 44px target'],
		['Calendar, Date Picker and Date Range Picker day', '28', '40'],
		['A row of the Time Picker and Clock wheels', '24, seven in view', '44, five in view'],
		['Accordion row', '32', '48'],
		['Sidebar and Nav List item', '26', '44'],
		['Pagination', '26', '40 high, 36 wide'],
		['A Table row that can be chosen or opened', '32', '44'],
		['Table column grip, Resizable handle', 'their band', 'a 44px target, the same thin line'],
		['Dialog, Drawer, Popover, Toast', 'unchanged', 'unchanged; their buttons take the touch sizes']
	];

	const variables = [
		['--row-height', '24', '44', 'a row of a list or a wheel'],
		['--control-height-sm', '24', '36', 'a small button, toggle or field'],
		['--control-height', '26', '40', 'a button, a toggle, a tab, a field'],
		['--control-height-lg', '30', '44', 'a large button, toggle or field'],
		['--section-height', '32', '48', 'an accordion row'],
		['--nav-height', '26', '44', 'a nav list or sidebar item'],
		['--day-size', '28', '40', 'a calendar day'],
		['--tap-target', '0', '44', 'the least a hit area grows to']
	];
</script>

<svelte:head>
	<title>Touch · human-kit design</title>
	<meta
		name="description"
		content="The components stay compact under a mouse and grow for a finger on a phone or a tablet."
	/>
</svelte:head>

<article class="doc-prose relative">
	<DocToolbar />
	<header>
		<Eyebrow />
		<h1>Touch</h1>
		<p>
			The components are compact under a mouse and grow for a finger. On a phone or a tablet a row
			is 44px, a button or a field 40, and a field's text 16px. There is nothing to set up: the
			theme does it.
		</p>
	</header>

	<section>
		<Heading id="detection" text="Detection" />
		<p>
			The touch sizes apply where the <em>primary</em> pointer is coarse:
			<code>@media (pointer: coarse)</code>. A phone and a tablet switch. A laptop with a touch
			screen keeps the compact sizes, since its primary pointer is the mouse or the trackpad. The
			width of the window plays no part: a narrow window on a desktop stays compact.
		</p>
	</section>

	<section>
		<Heading id="data-density" text="Force a density" />
		<p>
			<code>data-density="compact"</code> or <code>data-density="touch"</code> on the
			<code>html</code> element forces one for the whole app. On any other element it forces one for what
			that element holds, and the closest one wins.
		</p>
		<CodeBlock code={force} label="data-density" lang="svelte" />
	</section>

	<section>
		<Heading id="scale" text="The scale" />
		<p>Heights in pixels, for the small, default and large sizes where a part has three.</p>
		<div class="mt-4 overflow-x-auto">
			<table>
				<thead>
					<tr>
						<th scope="col">Part</th>
						<th scope="col">Mouse</th>
						<th scope="col">Touch</th>
					</tr>
				</thead>
				<tbody>
					{#each scale as [part, mouse, touch] (part)}
						<tr>
							<td>{part}</td>
							<td>{mouse}</td>
							<td>{touch}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p>
			Badge, Avatar, Kbd, Progress, Spinner, Separator, Alert and Empty State do not change: none of
			them is a target.
		</p>
	</section>

	<section>
		<Heading id="variables" text="Variables" />
		<p>
			The heights are variables of the theme, and every part reads them. Change one after the import
			of <code>human-kit-theme.css</code>, for the coarse pointer and for
			<code>data-density="touch"</code>, and every part with that height follows.
		</p>
		<div class="mt-4 overflow-x-auto">
			<table>
				<thead>
					<tr>
						<th scope="col">Variable</th>
						<th scope="col">Mouse</th>
						<th scope="col">Touch</th>
						<th scope="col">Use</th>
					</tr>
				</thead>
				<tbody>
					{#each variables as [name, mouse, touch, use] (name)}
						<tr>
							<td><code>{name}</code></td>
							<td>{mouse}</td>
							<td>{touch}</td>
							<td>{use}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<CodeBlock code={step} label="src/app.css" lang="css" />
	</section>

	<section>
		<Heading id="hit-areas" text="Hit areas" />
		<p>
			A checkbox, a radio, a switch, a slider's thumb and a small icon button keep their look. An
			invisible box around each grows its target to 44px on touch. A checkbox, a radio or a switch
			with a label is a 44px row, and a tap anywhere on it, the description too, toggles it. Their
			own room spaces such rows: on touch a stack of them drops its row gap, yours or a group's, so
			a row with a description keeps the rhythm of one without. The rows have to be the direct
			children of the stack.
		</p>
	</section>

	<section>
		<Heading id="hover" text="Hover" />
		<p>
			A grey under the pointer shows only where a pointer can hover: Tailwind's
			<code>hover:</code> and the kit's <code>hovered:</code> wait for
			<code>@media (hover: hover)</code>. A tap never leaves a row grey. The browser's grey flash on
			a tap is off, and a tap acts at once, without the wait for a double tap.
		</p>
	</section>

	<section>
		<Heading id="tooltips" text="Tooltips" />
		<p>
			A touch screen has no hover: a tooltip opens only on a long press, and most people never try
			one. Keep a tooltip for what a reader can do without, as the name of an icon button that is
			also its <code>aria-label</code>. Never put in a tooltip what the reader needs to finish the
			task. Put it on the page.
		</p>
	</section>

	<section>
		<Heading id="safe-areas" text="Safe areas" />
		<p>
			A drawer and the toasts keep clear of the notch, the rounded corners and the home bar. The
			browser reports those only to a page that covers the whole screen, thus add
			<code>viewport-fit=cover</code> to the viewport tag in <code>src/app.html</code>. The dialog
			and the command palette size themselves in <code>dvh</code>, the height left by the browser's
			bars.
		</p>
		<CodeBlock code={viewport} label="src/app.html" lang="svelte" />
	</section>

	<section>
		<Heading id="virtualized-lists" text="Virtualized lists" />
		<p>
			A virtualized list is told the height of its rows, and on touch they are taller. Read it once
			the page has mounted with <code>densityHeight()</code> from the density lib: on the server and
			under a mouse it is the compact one. A table row that can be chosen is
			<code>Math.max(32, densityHeight('--tap-target', 0))</code>.
		</p>
		<CodeBlock code={virtual} label="Virtualized select" lang="svelte" />
	</section>

	<section>
		<Heading id="your-parts" text="In your own parts" />
		<p>
			<code>density</code> from <code>$lib/density</code> holds the height classes the parts use.
			<code>touch:</code> applies a class on touch only, by the same rule. <code>hit-area</code>
			grows the target of a small control, which has to be positioned. <code>hovered:</code> styles
			<code>data-hovered</code> only where a pointer can hover.
		</p>
		<CodeBlock code={own} label="Your part" lang="svelte" />
	</section>
</article>
