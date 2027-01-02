/**
 * The words the parts say on their own: the names of icon buttons, the text of an empty list,
 * what a screen reader hears beside a mark. English by default.
 *
 * An app sets them once, in its root layout, with `provideLabels`. They travel in a Svelte
 * context, not in a module variable: on the server one module serves every request, and a
 * language set for one visitor would leak to the next. A prop on a part still wins over both.
 *
 * ```svelte
 * <script lang="ts">
 *   import { provideLabels } from '@registry/lib/labels';
 *   provideLabels({ close: 'Cerrar', noResults: 'Sin resultados' });
 * </script>
 * ```
 */
import { getContext, setContext } from 'svelte';

export type Labels = {
	/** The close button of a dialog, a drawer, a toast; the Escape hint of the command palette. */
	close: string;
	/** The action that closes the sheet of a select, when it shows as a sheet. */
	done: string;
	/** The way out of a menu shown as an action sheet, on its own under the rows. */
	cancel: string;
	/** The way back from a submenu, in a menu shown as a sheet. */
	back: string;
	/** The close button of an alert. */
	dismiss: string;
	/** Calendar, date picker and date range picker. */
	previousMonth: string;
	nextMonth: string;
	/** The button that opens a date picker. */
	chooseDate: string;
	/** The button that opens a date range picker, and the names of its two fields. */
	chooseDates: string;
	startDate: string;
	endDate: string;
	/** The button that opens a time picker, and the name of its panel. */
	chooseTime: string;
	time: string;
	/** The combobox's button that opens its list, and what an empty list says. */
	showOptions: string;
	noResults: string;
	/** The name of the list of a combobox or an autocomplete. */
	options: string;
	/** The combobox's clear button, with a value chosen and with only typed text. */
	clearSelection: string;
	clearInput: string;
	/** The command palette: its name, its search, its empty list, and the hints at its foot. */
	commandPalette: string;
	commandPlaceholder: string;
	nothingMatches: string;
	/** The heading of the commands listed before anything is typed. */
	suggestions: string;
	hintOpen: string;
	hintMove: string;
	/** The colour picker's hex field, its eyedropper and its swatches. */
	hex: string;
	pickFromScreen: string;
	swatches: string;
	/** The cross on a file in a drop zone's list. */
	removeFile: (name: string) => string;
	/** What a link off to another site says after its text, to a screen reader. */
	opensInNewTab: string;
	/** The button that holds the actions a toolbar has no room for. */
	moreActions: string;
	/** The chip that holds the items an overflow row hides: "3 more". */
	more: string;
	/** A message list: the button down to the end, alone and with messages not seen yet. */
	scrollToLatest: string;
	newMessages: (count: number) => string;
	/** Read in place of the dots of an author who is writing. */
	typing: string;
	/** The rule over the first message of a list not seen yet. */
	unreadMessages: string;
	/** The landmark of the pagination, its two arrows, and the name of a page. */
	pagination: string;
	previousPage: string;
	nextPage: string;
	page: (page: number) => string;
	/** @deprecated For the copies of Sidebar and Nav List in an app: the kit has neither. */
	mainNavigation: string;
	/** The handle between two resizable panels. */
	resizePanels: string;
	/** @deprecated As above. */
	collapseSidebar: string;
	/** @deprecated As above. */
	expandSidebar: string;
	/** What a spinner says to a screen reader. */
	loading: string;
	/** What a meter adds to its value, to a screen reader, when the value is not a good one. */
	meterWarning: string;
	meterCritical: string;
	/** What a step of a stepper says after its title, to a screen reader. */
	stepDone: string;
	stepUpcoming: string;
	/** A transfer list: the titles of its two lists, its searches and its empty lists. */
	available: string;
	selected: string;
	search: string;
	searchIn: (list: string) => string;
	/** The clear button of a transfer list's search and of a search field. */
	clearSearch: string;
	/** A tags input: the button that removes one tag, and the one that removes them all. */
	removeTag: (tag: string) => string;
	clearTags: string;
	/** The list of the chosen values of a combobox. */
	selectedValues: string;
	nothingHere: string;
	noMatches: string;
	/** The button that opens a branch of a tree. */
	openBranch: (title: string) => string;
	/** The composer: the name of its toolbar, and of each of its buttons. */
	formatting: string;
	bold: string;
	italic: string;
	strikethrough: string;
	inlineCode: string;
	link: string;
	bulletList: string;
	numberedList: string;
	quote: string;
	codeBlock: string;
	undo: string;
	redo: string;
	/** The composer's link editor: its address field and its two actions. */
	linkAddress: string;
	saveLink: string;
	removeLink: string;
	/** The composer's files: the button that picks them, their list, and a file's states. */
	attachImages: string;
	attachments: string;
	uploading: (name: string) => string;
	uploadFailed: string;
	/** Under the files, while the send button waits for them. */
	sendAfterUpload: string;
	sendNeedsRetry: string;
	retryUpload: (name: string) => string;
	/** The composer's send button. */
	send: string;
	/** A failed step of an agent's reasoning: what its second line says, and its button. */
	stepFailed: string;
	stepFailedAfter: (time: string) => string;
	retry: string;
};

export const defaultLabels: Labels = {
	close: 'Close',
	done: 'Done',
	cancel: 'Cancel',
	back: 'Back',
	dismiss: 'Dismiss',
	previousMonth: 'Previous month',
	nextMonth: 'Next month',
	chooseDate: 'Choose a date',
	chooseDates: 'Choose dates',
	startDate: 'Start date',
	endDate: 'End date',
	chooseTime: 'Choose a time',
	time: 'Time',
	showOptions: 'Show options',
	noResults: 'No results',
	options: 'Options',
	clearSelection: 'Clear selection',
	clearInput: 'Clear input',
	commandPalette: 'Command palette',
	commandPlaceholder: 'Search for a page or an action…',
	nothingMatches: 'Nothing matches',
	suggestions: 'Suggestions',
	hintOpen: 'Open',
	hintMove: 'Move',
	hex: 'Hex',
	pickFromScreen: 'Pick a colour from the screen',
	swatches: 'Swatches',
	removeFile: (name) => `Remove ${name}`,
	opensInNewTab: '(opens in a new tab)',
	moreActions: 'More actions',
	more: 'more',
	scrollToLatest: 'Scroll to the latest message',
	newMessages: (count) => (count === 1 ? '1 new message' : `${count} new messages`),
	typing: 'Writing…',
	unreadMessages: 'New messages',
	pagination: 'Pagination',
	previousPage: 'Previous page',
	nextPage: 'Next page',
	page: (page) => `Page ${page}`,
	mainNavigation: 'Main',
	resizePanels: 'Resize the panels',
	collapseSidebar: 'Collapse the sidebar',
	expandSidebar: 'Expand the sidebar',
	loading: 'Loading',
	meterWarning: 'warning',
	meterCritical: 'critical',
	stepDone: 'completed',
	stepUpcoming: 'not started',
	available: 'Available',
	selected: 'Selected',
	search: 'Search',
	searchIn: (list) => `Search ${list}`,
	clearSearch: 'Clear search',
	removeTag: (tag) => `Remove ${tag}`,
	clearTags: 'Remove all tags',
	selectedValues: 'Selected values',
	nothingHere: 'Nothing here',
	noMatches: 'No matches',
	openBranch: (title) => `Open ${title}`,
	formatting: 'Formatting',
	bold: 'Bold',
	italic: 'Italic',
	strikethrough: 'Strikethrough',
	inlineCode: 'Code',
	link: 'Link',
	bulletList: 'Bulleted list',
	numberedList: 'Numbered list',
	quote: 'Quote',
	codeBlock: 'Code block',
	undo: 'Undo',
	redo: 'Redo',
	linkAddress: 'Link address',
	saveLink: 'Save',
	removeLink: 'Remove link',
	attachImages: 'Attach images',
	attachments: 'Attachments',
	uploading: (name) => `Uploading ${name}`,
	uploadFailed: 'Upload failed',
	sendAfterUpload: 'You can send once the upload finishes.',
	sendNeedsRetry: 'Retry or remove the failed file to send.',
	retryUpload: (name) => `Retry ${name}`,
	send: 'Send',
	stepFailed: 'Failed',
	stepFailedAfter: (time) => `Failed after ${time}`,
	retry: 'Retry'
};

const KEY = Symbol('human-kit.labels');

/**
 * Sets the labels for every part below the calling component. Call it while the component
 * initialises, as any context. Give only the ones to change: the rest come from the nearest
 * provider above, or from the English defaults.
 *
 * Pass a function to follow a language that changes at run time: it is read each time a label
 * is, thus a `$state` it reads keeps the parts up to date.
 */
export function provideLabels(labels: Partial<Labels> | (() => Partial<Labels>)) {
	const read = typeof labels === 'function' ? labels : () => labels;
	const parent = useLabels();
	const resolved = {} as Labels;
	for (const key of Object.keys(defaultLabels) as (keyof Labels)[]) {
		Object.defineProperty(resolved, key, {
			enumerable: true,
			get: () => read()[key] ?? parent[key]
		});
	}
	setContext(KEY, resolved);
	return resolved;
}

/** The labels in effect here. Read them in the markup or in a `$derived`, not once in the script. */
export function useLabels(): Labels {
	return getContext<Labels | undefined>(KEY) ?? defaultLabels;
}
