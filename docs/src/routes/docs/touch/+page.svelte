<script lang="ts">
	import { resolve } from '$app/paths';
	import { adaptive, force, keyboard, own, step, viewport, virtual } from './snippets';
	import Eyebrow from '$lib/shell/eyebrow.svelte';
	import Heading from '$lib/shell/heading.svelte';
	import DocToolbar from '$lib/shell/doc-toolbar.svelte';
	import CodeBlock from '$lib/components/code-block.svelte';
	import Demo from '$lib/components/demo.svelte';
	import AdaptiveDialog from '$lib/demos/dialog/adaptive.svelte';
	import adaptiveDialogSource from '$lib/demos/dialog/adaptive.svelte?raw';
	import AdaptiveMenu from '$lib/demos/menu/adaptive.svelte';
	import adaptiveMenuSource from '$lib/demos/menu/adaptive.svelte?raw';
	import AdaptivePopover from '$lib/demos/popover/adaptive.svelte';
	import adaptivePopoverSource from '$lib/demos/popover/adaptive.svelte?raw';
	import AdaptiveSelect from '$lib/demos/select/sheet.svelte';
	import adaptiveSelectSource from '$lib/demos/select/sheet.svelte?raw';
	import SelectWays from '$lib/demos/select/ways.svelte';
	import selectWaysSource from '$lib/demos/select/ways.svelte?raw';
	import ComboboxWays from '$lib/demos/combobox/ways.svelte';
	import comboboxWaysSource from '$lib/demos/combobox/ways.svelte?raw';
	import AutocompleteWays from '$lib/demos/autocomplete/ways.svelte';
	import autocompleteWaysSource from '$lib/demos/autocomplete/ways.svelte?raw';
	import DateWays from '$lib/demos/date-picker/ways.svelte';
	import dateWaysSource from '$lib/demos/date-picker/ways.svelte?raw';
	import RangeWays from '$lib/demos/date-range-picker/ways.svelte';
	import rangeWaysSource from '$lib/demos/date-range-picker/ways.svelte?raw';
	import TimeWays from '$lib/demos/time-picker/ways.svelte';
	import timeWaysSource from '$lib/demos/time-picker/ways.svelte?raw';
	import ColorWays from '$lib/demos/color-picker/ways.svelte';
	import colorWaysSource from '$lib/demos/color-picker/ways.svelte?raw';
	import NativeSelect from '$lib/demos/select/native.svelte';
	import nativeSelectSource from '$lib/demos/select/native.svelte?raw';

	// The family, its size under a mouse, and on a touch device: height, then type and icon.
	const scale = [
		[
			'Text fields: Input, Textarea, Number Field, Search Field, Combobox, Date and Time Picker',
			'24 · 26 · 30, 12–16px type, 9px corner, grey with no edge',
			'32 · 40 · 44, 16px type, 10px corner, the look its variant asks for'
		],
		['Field label · hint under a field', '13 · 11', '14 medium in a grey under the ink · 13'],
		['Pin Input cell', '28 · 36 · 44', '36, 16px digits'],
		[
			'Button, Toggle, Toggle Group, segmented Tabs',
			'24 · 26 · 30, 12 · 12 · 13px type, 16px icon, 8px side room',
			'32 · 40 · 44, 14 · 15 · 16px type at 550, 18px icon, 12 · 16 · 18px side room, 2px less a side beside an icon'
		],
		[
			'A button with an icon alone',
			'24 · 26 · 30 square, 14–16px icon',
			'32 · 40 · 44 square, 18px icon'
		],
		['Line Tabs', '36, 13px', '36, 14px, the strip scrolls sideways'],
		[
			'A row of Menu, Select, Listbox, Combobox, Autocomplete, Tree, Transfer List',
			'24, 13px, 14px icon and check, 6px side room',
			'36, 16px, 18px icon and check, 12px side room'
		],
		['Shortcut, group label, count', '11–12px', '13px'],
		[
			'A panel around rows: Menu, Select, Listbox, Tree',
			'4px room, 12px corner, 8px on its rows',
			'4px room, 13px corner, 9px on its rows'
		],
		['Checkbox, Radio', '16', '17, a 44px target'],
		['Switch', '36 × 20', '38.25 × 21.25, a 44px target'],
		[
			'A labelled Checkbox, Radio or Switch',
			'its line, 13px label',
			'a 44px row, 14px label, all of it a target, the control on its first line'
		],
		['Settings List row', '32, 13px', '40, 16px, 16px from the edge of its box'],
		['Slider', '16px thumb', '24px thumb, 44px track and target'],
		['Rating', 'a star', 'each star a 44px target'],
		[
			'Calendar, Date Picker and Date Range Picker day',
			'28, 13px',
			'32, 14px; weekday 13px, month 16px'
		],
		['A row of the Time Picker and Clock wheels', '24, seven in view', '36, five in view, 16px'],
		['Accordion row', '32, 13px title', '40, 16px title, 14px text'],
		['Sidebar and Nav List item', '26, 13px, 16px icon', '36, 16px, 18px icon'],
		['Pagination', '26, 12px', '40 square, 15px'],
		['A Table row that can be chosen or opened', '32, 13px', '36, 14px'],
		['Table column grip, Resizable handle', 'their band', 'a 44px target, the same thin line'],
		[
			'Dialog, Drawer, Popover',
			'14px title, 13px text, 12px room, the buttons on a grey ledge',
			'17px semibold title, 14px text, 20px room, the buttons side by side on the panel'
		],
		[
			'Kanban card and column',
			'13px, 4px between name and note',
			'16px, 2px between name and note'
		],
		['Toast', '13px', '14px, 18px icon']
	];

	// The overlays that change form on a phone.
	const adaptiveParts = [
		[
			'Menu, Context Menu',
			'a popover',
			'an action sheet: full rows, a Cancel apart, submenus drilled into with a Back'
		],
		[
			'Select',
			'a popover under the field',
			"a sheet with the field's name and Done; the native picker stays opt-in"
		],
		['Popover', 'a popover', 'a sheet that holds the same content'],
		['Dialog', 'centred', "a sheet, the footer's buttons within reach of the thumb"],
		['Dialog with role="alertdialog"', 'centred', 'centred: a confirmation waits for an answer'],
		[
			'Combobox, Date Picker, Date Range Picker, Time Picker',
			'a popover under the field',
			'the same popover: the field stays in view'
		],
		['Autocomplete.Content', 'a popover under its button', 'a sheet with its search box'],
		['Tooltip', 'on hover or focus', 'on a long press, never a sheet']
	];

	// Each variable, compact and touch: a height, a size of type (size/line height), a room or a corner.
	const variables = [
		['--row-height', '24', '36', 'a row of a list inside a panel, a wheel'],
		['--control-height-sm', '24', '32', 'a small button, toggle or field'],
		['--control-height', '26', '40', 'a button, a toggle, a tab, a field'],
		['--control-height-lg', '30', '44', 'a large button, toggle or field'],
		['--section-height', '32', '40', 'an accordion row, a settings row'],
		['--nav-height', '26', '36', 'a nav list or sidebar item'],
		['--day-size', '28', '32', 'a calendar day'],
		['--tap-target', '0', '44', 'the least a hit area grows to'],
		['--control-text-sm', '12/18', '14/20', 'a small button or toggle'],
		['--control-text', '12/18', '15/20', 'a button, a toggle, a segment'],
		['--control-text-lg', '13/20', '16/22', 'a large button'],
		['--control-weight', '500', '550', 'the label of a button or a toggle'],
		['--label-text', '13/20', '14/20', 'a tab, a day, a page, a label, a description'],
		['--label-weight', '400', '500', "a field's label"],
		['--label-ink-mix', '100%', '47%', "the ink in a field's label, the rest muted"],
		['--row-text', '13/20', '16/22', 'a row of a list, a nav item, a section title'],
		['--meta-text', '12/18', '13/18', 'a group heading, a count, a column name'],
		['--caption-text', '11/16', '13/18', 'a shortcut, a weekday, a hint'],
		['--title-text', '14/22', '17/24', 'the title of a dialog or a drawer'],
		['--title-weight', '500', '600', 'the title of a dialog or a drawer'],
		['--tracking', 'normal', '-0.004em', "the page's text"],
		['--row-tracking', 'normal', '-0.011em', '16px text: a row, a field'],
		['--title-tracking', 'normal', '-0.018em', 'a title'],
		['--icon-size-sm', '14', '18', 'the icon of a row or a small control'],
		['--icon-size', '16', '18', 'the icon of a control or a nav item'],
		['--control-px-sm', '6', '12', 'the side room of a small control'],
		['--control-px', '8', '16', 'the side room of a control or a nav item'],
		['--control-px-lg', '12', '18', 'the side room of a large control'],
		['--control-gap', '6', '6', "between a control's icon and label"],
		['--control-radius', '8', '9', 'the corner of a control or a field'],
		['--control-radius-sm', '6', '9', 'the corner of a small field'],
		['--row-px', '6', '12', 'the side room of a row'],
		['--row-gap', '8', '12', "between a row's icon or check and its text"],
		['--panel-pad', '4', '4', 'the room between a panel and its rows'],
		['--panel-radius', '12', '13', 'the corner of a panel or a card'],
		['--row-radius', '8', '9', "the corner of a row: derived, the panel's less its room"],
		['--overlay-px', '12', '20', 'the side room of a dialog, drawer or popover'],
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
			part grows as a whole, the way a phone's own controls are drawn, in two heights: a row inside
			a panel (a menu, a list, a nav) is 36px, and what spans the screen on its own (a field, a
			button, a row of a settings list) is 40. The type is a phone's: 16px in a row and a field, 15
			semibold on a button, 14 on a label, 13 for the quiet words and 17 semibold on a title. The
			corners stay as they are and nest. What is smaller than a finger keeps an invisible 44px
			target. There is nothing to set up: the theme does it.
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
		<Heading id="adaptive-overlays" text="Adaptive overlays" />
		<p>
			On a phone an overlay changes its form, not only its size. A menu written once opens as a
			popover under a mouse and as an action sheet on a phone; a select, a popover and a dialog open
			as a sheet from the bottom of the screen. Each sheet is the drawer's, in one frame: the same
			corners, the same travel, the same fit above the keyboard. Every part takes
			<code>presentation</code> on its content, <code>auto</code> by default.
		</p>
		<div class="mt-4 overflow-x-auto">
			<table class="doc-stack">
				<thead>
					<tr>
						<th scope="col">Part</th>
						<th scope="col">Desktop</th>
						<th scope="col">Phone</th>
					</tr>
				</thead>
				<tbody>
					{#each adaptiveParts as [part, mouse, phone] (part)}
						<tr>
							<td>{part}</td>
							<td data-label="Desktop">{mouse}</td>
							<td data-label="Phone">{phone}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p>
			A phone is a coarse primary pointer on a screen 40rem (640px) wide or less, or 30rem (480px)
			tall or less, which is the same phone on its side. A tablet keeps the popovers: it has the
			room of a laptop. A narrow desktop window keeps them too: a mouse reaches a popover anywhere.
			The query lives in one place, <code>phoneQuery</code> in <code>$lib/presentation</code>, with
			<code>isPhone()</code> to read it.
		</p>
		<p>
			The form is chosen as the overlay opens and kept until it has closed. The server renders every
			overlay closed, so the page hydrates the same on every device. A phone turned on its side with
			a sheet open keeps the sheet: the focus and the finger stay where they were.
		</p>
		<p>
			<code>presentation="popover"</code> (<code>"dialog"</code> on a dialog) keeps the desktop form
			on a phone, for a menu in a dense toolbar or a select in a filter, beside what it changes.
			<code>presentation="sheet"</code> opens the sheet everywhere. The select's older
			<code>sheet</code> prop still works: <code>always</code> is <code>presentation="sheet"</code>.
			Every picker also opens as a <a href="#ways-to-open">dialog</a>.
		</p>
		<CodeBlock code={adaptive} label="presentation" lang="svelte" />
		<p>
			Each demo below shows the <code>auto</code> form first, then the forced desktop one. Open them in
			the phone mode of your browser to see the sheets.
		</p>
		<div class="mt-4 flex flex-col gap-4">
			<Demo component={AdaptiveMenu} source={adaptiveMenuSource} />
			<Demo component={AdaptiveSelect} source={adaptiveSelectSource} />
			<Demo component={AdaptivePopover} source={adaptivePopoverSource} />
			<Demo component={AdaptiveDialog} source={adaptiveDialogSource} />
		</div>
		<p>
			The keys stay the same in both forms. A menu shown as a sheet is still a
			<code>role="menu"</code>: the arrows move through its rows, Escape closes it and the focus
			goes back to the trigger. Its Cancel and a submenu's Back are rows of the menu. A sheet made
			from a popover or a dialog is a modal <code>role="dialog"</code> named by the same title, with the
			focus kept inside it.
		</p>
	</section>

	<section>
		<Heading id="ways-to-open" text="Ways to open a picker" />
		<p>
			<code>presentation</code> has one vocabulary, for any screen, on
			<code>Select.Content</code>, <code>Autocomplete.Content</code> and the <code>Root</code> of the
			combobox, the date, date range, time and colour pickers:
		</p>
		<ul>
			<li>
				<code>popover</code>, under the field: with a mouse, for a short choice that stays beside
				what it changes.
			</li>
			<li>
				<code>sheet</code>, from the bottom of the screen: on a phone, where it comes to the thumb
				and swipes away.
			</li>
			<li>
				<code>dialog</code>, in the middle of a dimmed page: on a phone or a dense screen, when the
				choice deserves the whole attention. It is as tall as its rows up to most of the screen,
				opens with the chosen one in view and grows from the side of its field.
			</li>
		</ul>
		<p>
			<code>auto</code>, the default, keeps what each part does on its own: a select and an
			<code>Autocomplete.Content</code> are a sheet on a phone and a popover elsewhere; a combobox and
			the date and time pickers are a popover on both; a colour picker is drawn on the page. A sheet and
			a dialog are modal: the page behind does not scroll and is out of a screen reader's reach, their
			name is the field's, and Escape, a press outside and the back gesture of Android close them. One
			choice closes them; several, a time and a colour wait for Done. A search box goes with them, at
			the top, above the on-screen keyboard.
		</p>
		<div class="mt-4 flex flex-col gap-4">
			<Demo component={SelectWays} source={selectWaysSource} />
			<Demo component={ComboboxWays} source={comboboxWaysSource} />
			<Demo component={AutocompleteWays} source={autocompleteWaysSource} />
			<Demo component={DateWays} source={dateWaysSource} />
			<Demo component={RangeWays} source={rangeWaysSource} />
			<Demo component={TimeWays} source={timeWaysSource} />
			<Demo component={ColorWays} source={colorWaysSource} />
		</div>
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
			<table class="doc-stack">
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
							<td data-label="Mouse">{mouse}</td>
							<td data-label="Touch">{touch}</td>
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
			<table class="doc-stack">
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
							<td data-label="Mouse">{mouse}</td>
							<td data-label="Touch">{touch}</td>
							<td data-label="Use">{use}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<CodeBlock code={step} label="src/app.css" lang="css" />
	</section>

	<section>
		<Heading id="fewer-boxes" text="Fewer boxes" />
		<p>
			A phone's screen is small, and a box around every part fills it with lines. The footer of a
			dialog and a drawer drops its grey ledge on touch, and its buttons stand side by side on the
			panel, half and half, the main one at the end. A field keeps the look its <code>variant</code>
			asks for, the default one grey with no edge as under a mouse: set
			<code>variant="outline"</code>
			for a white box with a hairline. In light, the quiet words are a hair darker and the primary is
			a step deeper; the dark theme keeps its own. For a phone's own patterns, a drawer takes a
			<a href="{resolve('/docs/components/[name]', { name: 'drawer' })}#bar">bar</a>
			with Cancel and Save instead of a footer, a select opens its options
			<a href="{resolve('/docs/components/[name]', { name: 'select' })}#sheet">in a sheet</a>, and
			settings go in a
			<a href={resolve('/docs/components/[name]', { name: 'settings-list' })}>Settings List</a>.
		</p>
	</section>

	<section>
		<Heading id="native-pickers" text="Native pickers" />
		<p>
			A select can open the phone's own picker, the wheel of iOS or the sheet of Android, instead of
			the kit's list: <code>native="touch"</code> on <code>Select.Trigger</code> does so on a touch
			device and keeps the kit's list under a mouse, <code>native="always"</code> everywhere. The trigger
			looks the same. A menu has no native counterpart on the web, so a Menu or a Context Menu always
			opens the kit's own list.
		</p>
		<div class="mt-4">
			<Demo component={NativeSelect} source={nativeSelectSource} />
		</div>
	</section>

	<section>
		<Heading id="corners" text="Nested corners" />
		<p>
			A rounded box set a few pixels inside another, near its corner, takes the outer corner less
			the room between them, so the two curves run parallel: a row in a menu, a button in a footer,
			a chip in a rail. The theme derives the row's corner from the panel's,
			<code>--row-radius: calc(var(--panel-radius) - var(--panel-pad))</code>, so the two cannot
			drift apart; change the panel's corner or its room and the rows follow. A test checks every
			page of these docs, in both densities, for a nested corner that does not.
		</p>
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
		<Heading id="on-screen-keyboard" text="On-screen keyboard" />
		<p>
			An overlay that holds a text field ends above the keyboard: the dialog and the command palette
			fit the part of the screen it leaves, a sheet rides up on top of it, and a popover or a menu
			turns up above its trigger. The panel keeps its rounded corners in view, and what it holds
			scrolls inside it. This covers the dialog, the drawer and its sheets, the select's sheet, the
			command palette, the popover and the menu. The command palette also drops the key hints at its
			foot on touch: a phone has no such keys, and the row would take height from the list.
		</p>
		<p>
			A browser shows the keyboard one of two ways. Chrome on Android shrinks the page with it when
			the viewport tag says <code>interactive-widget=resizes-content</code>, the tag above:
			<code>dvh</code> then shrinks too, and the overlays fit with CSS alone, before the page has
			hydrated. iOS Safari, and Chrome without the tag, keep the page's height and shrink only the
			visual viewport, which no CSS unit reads. For those, an open overlay tracks
			<code>window.visualViewport</code> with <code>trackVisualViewport()</code> from
			<code>$lib/visual-viewport</code>, which writes the visible height on
			<code>&lt;html&gt;</code> as <code>--visual-viewport-height</code>, with
			<code>--visual-viewport-top</code> and <code>--keyboard-inset</code>. They are set only while
			the keyboard covers something. Otherwise every overlay sizes itself in <code>dvh</code>, as
			before.
		</p>
		<p>
			An overlay of your own does the same: call <code>trackVisualViewport()</code> in an effect
			while it is open, and give its panel a class of <code>viewportFit</code> from the same lib:
			<code>centred</code>, <code>high</code> or <code>edges</code>.
		</p>
		<CodeBlock code={keyboard} label="Your overlay" lang="svelte" />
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
