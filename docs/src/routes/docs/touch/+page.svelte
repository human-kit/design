<script lang="ts">
	import { force, own, step, viewport, virtual } from './snippets';
	import Eyebrow from '$lib/shell/eyebrow.svelte';
	import Heading from '$lib/shell/heading.svelte';
	import DocToolbar from '$lib/shell/doc-toolbar.svelte';
	import CodeBlock from '$lib/components/code-block.svelte';

	// The family, its size under a mouse, and on a touch device: height, then type and icon.
	const scale = [
		[
			'Text fields: Input, Textarea, Number Field, Search Field, Combobox, Date and Time Picker',
			'24 · 26 · 30, 12–16px type, 8px corner',
			'28 · 32 · 36, 16px type, 9px corner'
		],
		['Field label · hint under a field', '13 · 11', '13 · 11'],
		['Pin Input cell', '28 · 36 · 44', '36, 16px digits'],
		[
			'Button, Toggle, Toggle Group, segmented Tabs',
			'24 · 26 · 30, 12 · 12 · 13px type, 16px icon, 8px side room',
			'28 · 32 · 36, 12 · 13 · 14px type, 16px icon, 9 · 11 · 14px side room, 2px less a side beside an icon'
		],
		[
			'A button with an icon alone',
			'24 · 26 · 30 square, 14–16px icon',
			'28 · 32 · 36 square, 15–16px icon'
		],
		['Line Tabs', '36, 13px', '36, 13px, the strip scrolls sideways'],
		[
			'A row of Menu, Select, Listbox, Combobox, Autocomplete, Tree, Transfer List',
			'24, 13px, 14px icon and check, 6px side room',
			'36, 14px, 15px icon and check, 9px side room'
		],
		['Shortcut, group label, count', '11–12px', '11–12px'],
		[
			'A panel around rows: Menu, Select, Listbox, Tree',
			'4px room, 12px corner',
			'4px room, 13px corner'
		],
		['Checkbox, Radio', '16', '17, a 44px target'],
		['Switch', '36 × 20', '38.25 × 21.25, a 44px target'],
		[
			'A labelled Checkbox, Radio or Switch',
			'its line, 13px label',
			'a 44px row, 13px label, all of it a target'
		],
		['Slider', '16px thumb', '24px thumb, 44px track and target'],
		['Rating', 'a star', 'each star a 44px target'],
		[
			'Calendar, Date Picker and Date Range Picker day',
			'28, 13px',
			'32, 13px; weekday 11px, month 14px'
		],
		['A row of the Time Picker and Clock wheels', '24, seven in view', '36, five in view, 14px'],
		['Accordion row', '32, 13px title', '40, 14px title, 13px text'],
		['Sidebar and Nav List item', '26, 13px, 16px icon', '36, 14px, 16px icon'],
		['Pagination', '26, 12px', '32 square, 13px'],
		['A Table row that can be chosen or opened', '32, 13px', '36, 13px'],
		['Table column grip, Resizable handle', 'their band', 'a 44px target, the same thin line'],
		[
			'Dialog, Drawer, Popover',
			'14px title, 13px text, 12px room',
			'15px title, 13px text, 13px room'
		],
		['Toast', '13px', '13px, 16px icon']
	];

	// Each variable, compact and touch: a height, a size of type (size/line height), a room or a corner.
	const variables = [
		['--row-height', '24', '36', 'a row of a list or a wheel'],
		['--control-height-sm', '24', '28', 'a small button, toggle or field'],
		['--control-height', '26', '32', 'a button, a toggle, a tab, a field'],
		['--control-height-lg', '30', '36', 'a large button, toggle or field'],
		['--section-height', '32', '40', 'an accordion row'],
		['--nav-height', '26', '36', 'a nav list or sidebar item'],
		['--day-size', '28', '32', 'a calendar day'],
		['--tap-target', '0', '44', 'the least a hit area grows to'],
		['--control-text-sm', '12/18', '12/18', 'a small button or toggle'],
		['--control-text', '12/18', '13/18', 'a button, a toggle, a segment'],
		['--control-text-lg', '13/20', '14/20', 'a large button'],
		['--label-text', '13/20', '13/20', 'a tab, a day, a page, a label, a table'],
		['--row-text', '13/20', '14/20', 'a row of a list, a nav item, a section title'],
		['--meta-text', '12/18', '12/18', 'a group heading, a count, a column name'],
		['--caption-text', '11/16', '11/16', 'a shortcut, a weekday, a hint'],
		['--title-text', '14/22', '15/22', 'the title of a dialog or a drawer'],
		['--icon-size-sm', '14', '15', 'the icon of a row or a small control'],
		['--icon-size', '16', '16', 'the icon of a control or a nav item'],
		['--control-px-sm', '6', '9', 'the side room of a small control'],
		['--control-px', '8', '11', 'the side room of a control or a nav item'],
		['--control-px-lg', '12', '14', 'the side room of a large control'],
		['--control-gap', '6', '6', "between a control's icon and label"],
		['--control-radius', '8', '9', 'the corner of a control or a field'],
		['--control-radius-sm', '6', '9', 'the corner of a small field'],
		['--row-px', '6', '9', 'the side room of a row'],
		['--row-gap', '8', '9', "between a row's icon or check and its text"],
		['--panel-pad', '4', '4', 'the room between a panel and its rows'],
		['--panel-radius', '12', '13', 'the corner of a panel or a card'],
		['--row-radius', '8', '9', "the corner of a row: the panel's less its room"],
		['--overlay-px', '12', '13', 'the side room of a dialog, drawer or popover'],
		['--choice-scale', '1', '1.0625', 'a checkbox, a radio, a switch']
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
			The components are compact under a mouse and grow for a finger. On a phone or a tablet each
			part grows as a whole, the way a phone's own dense controls are drawn: a row is 36px with 14px
			text and 15px icons, a button 32 with 13px text, 16px icons and wider sides, a field 32 with
			16px text, and the corners, the checks and the room inside a panel grow with them. What is
			smaller than a finger keeps an invisible 44px target. There is nothing to set up: the theme
			does it.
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
		<p>
			Sizes in pixels, for the small, default and large sizes where a part has three. Type is the
			size of the text; a line height goes with each.
		</p>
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
			Every size that changes with the density is a variable of the theme, and every part reads the
			same ones: a height, a size of type, an icon, a side room, a gap, a corner. Under a mouse they
			hold the compact sizes, which are the kit's desktop ones. Change one after the import of
			<code>human-kit-theme.css</code>, for the coarse pointer and for
			<code>data-density="touch"</code>, and every part that reads it follows. A size of type is two
			variables, the size and its line height: <code>--row-text</code> and
			<code>--row-leading</code>.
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
			A checkbox and a radio grow from 16 to 17px on touch, a switch in proportion, and a slider's
			thumb from 16 to 24. An invisible box around each, and around a small icon button, grows its
			target to 44px, whatever it draws. A row among rows, of a list, a nav or a table, is its own
			target: 36px, the next one no closer. A checkbox, a radio or a switch with a label is a 44px
			row, and a tap anywhere on it, the description too, toggles it. Their own room spaces such
			rows: on touch a stack of them drops its row gap, yours or a group's, so a row with a
			description keeps the rhythm of one without. The rows have to be the direct children of the
			stack.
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
			<code>Math.max(32, densityHeight('--row-height', 24))</code>.
		</p>
		<CodeBlock code={virtual} label="Virtualized select" lang="svelte" />
	</section>

	<section>
		<Heading id="your-parts" text="In your own parts" />
		<p>
			<code>density</code> from <code>$lib/density</code> holds the classes the parts use: the
			heights, and <code>density.text</code>, <code>density.icons</code>, <code>density.px</code>
			and the corners and rooms, each reading its variable.
			<code>touch:</code> applies a class on touch only, by the same rule. <code>hit-area</code>
			grows the target of a small control, which has to be positioned. <code>hovered:</code> styles
			<code>data-hovered</code> only where a pointer can hover.
		</p>
		<CodeBlock code={own} label="Your part" lang="svelte" />
	</section>
</article>
