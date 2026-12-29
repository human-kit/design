import { getContext, setContext, type Snippet } from 'svelte';
import type { ComposerSize, ComposerVariant } from './composer-variants';

const KEY = Symbol('human-kit.composer');

/** What the styled root tells its parts: its look, and the link editor's door. */
export type ComposerStyleContext = {
	readonly variant: ComposerVariant;
	readonly size: ComposerSize;
	readonly invalid: boolean;
	/** The id of the line that says why the send button waits. */
	readonly noteId?: string;
	/** `Composer.Attachments` says it is there; the answer takes that back. */
	showFiles?: () => () => void;
	/** Why the composer did not take the last files, a message for each. */
	readonly refused?: string[];
	/** Set by `Composer.Link` while it is in the toolbar: opens its editor (Mod+K). */
	openLink: (() => void) | null;
	/** The link editor is open: the focus is in the composer, though not in its text. */
	linking: boolean;
};

/** A row of the composer that the link editor takes over: the bar, or a toolbar on its own. */
export type ComposerRow = {
	/** The editor of the row's `Composer.Link`, once it has been opened. */
	editor: Snippet | null;
	open: boolean;
	/** The composer itself: the host of a link button that stands in no bar and no toolbar. */
	root?: boolean;
};

const ROW = Symbol('human-kit.composer-row');

export function setComposerRow(row: ComposerRow) {
	return setContext(ROW, row);
}

export function getComposerRow() {
	return getContext<ComposerRow | undefined>(ROW);
}

export function setComposerStyle(ctx: ComposerStyleContext) {
	return setContext(KEY, ctx);
}

export function getComposerStyle(): ComposerStyleContext {
	return (
		getContext<ComposerStyleContext | undefined>(KEY) ?? {
			variant: 'default',
			size: 'default',
			invalid: false,
			openLink: null,
			linking: false
		}
	);
}
