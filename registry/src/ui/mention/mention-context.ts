import { getContext, setContext } from 'svelte';
import type { MentionTone } from './mention-variants';

const KEY = Symbol('human-kit.mention');

/** What the root tells its field: the tone of each trigger's tokens. */
export type MentionStyleContext = {
	toneOf(trigger: string): MentionTone;
	/** Runs `listener` after each pick is inserted; gives the function that stops it. */
	onPick(listener: () => void): () => void;
};

export function setMentionStyle(ctx: MentionStyleContext) {
	setContext(KEY, ctx);
}

export function getMentionStyle(): MentionStyleContext {
	return (
		getContext<MentionStyleContext | undefined>(KEY) ?? {
			toneOf: () => 'primary',
			onPick: () => () => {}
		}
	);
}
