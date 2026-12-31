import { getContext, setContext } from 'svelte';

/** What the links and the card share: the card's state, and whether a finger's hold opened it. */
export type PreviewCardKit = {
	open: boolean;
	trigger: HTMLElement | null | undefined;
	/** Opened by holding a link: the page is dimmed behind, and the card can be dragged away. */
	peek: boolean;
	/** The card on screen, for the finger that opened it to drag. */
	card: HTMLElement | null;
};

const KEY = Symbol('human-kit.preview-card');

export const setPreviewCardKit = (kit: PreviewCardKit) => setContext(KEY, kit);
export const getPreviewCardKit = () => getContext<PreviewCardKit | undefined>(KEY);
