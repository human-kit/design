import type { ComposerContext } from '@human-kit/ui/composer';

/** Why the message cannot be sent yet. */
export type ComposerSendBlock = 'empty' | 'uploading' | 'failed';

/**
 * The one rule behind `Composer.Send` and the key that sends, for a button of your own too:
 * `null` when the message can go. A failed file has to be retried or removed, as sending would
 * drop it.
 */
export function getSendBlock(composer: ComposerContext): ComposerSendBlock | null {
	if (composer.failed) return 'failed';
	if (composer.uploading) return 'uploading';
	return composer.isEmpty ? 'empty' : null;
}
