import { getContext, setContext } from 'svelte';
import type { ComposerSize, ComposerVariant } from './composer-variants';

const KEY = Symbol('human-kit.composer');

/** What the styled root tells its parts: its look, and the link editor's door. */
export type ComposerStyleContext = {
	readonly variant: ComposerVariant;
	readonly size: ComposerSize;
	readonly invalid: boolean;
	/** Set by `Composer.Link` while it is in the toolbar: opens its editor (Mod+K). */
	openLink: (() => void) | null;
};

export function setComposerStyle(ctx: ComposerStyleContext) {
	return setContext(KEY, ctx);
}

export function getComposerStyle(): ComposerStyleContext {
	return (
		getContext<ComposerStyleContext | undefined>(KEY) ?? {
			variant: 'default',
			size: 'default',
			invalid: false,
			openLink: null
		}
	);
}
