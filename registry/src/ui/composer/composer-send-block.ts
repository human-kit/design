import type { ComposerContext } from '@human-kit/ui/composer';

/** Why the message cannot be sent yet. */
export type ComposerSendBlock = 'empty' | 'uploading' | 'failed';

// Workaround for @human-kit/ui: `isEmpty` is false for spaces, empty lines and empty blocks.
// A mention or an image is something to send; a line break is not.
function isBlank(doc: ComposerContext['state']['doc']) {
	let blank = true;
	doc.descendants((node) => {
		if (node.isText ? node.text?.trim() : node.isLeaf && node.type.name !== 'hardBreak') {
			blank = false;
		}
		return blank;
	});
	return blank;
}

/**
 * The one rule behind `Composer.Send` and the key that sends, for a button of your own too:
 * `null` when the message can go. A failed file has to be retried or removed, as sending would
 * drop it.
 */
export function getSendBlock(composer: ComposerContext): ComposerSendBlock | null {
	const files = composer.attachments;
	if (files.some((file) => file.status === 'error')) return 'failed';
	if (composer.uploading) return 'uploading';
	return files.length === 0 && isBlank(composer.state.doc) ? 'empty' : null;
}
