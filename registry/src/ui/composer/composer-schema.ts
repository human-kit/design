import { createComposerSchema, mentionNodeSpec } from '@human-kit/ui/composer';
import { mentionTokenClass, type MentionTone } from '@registry/ui/mention';

type MentionNode = Parameters<NonNullable<typeof mentionNodeSpec.toDOM>>[0];

export type KitSchemaOptions = {
	/** Nodes and marks to leave out, as `['image', 'codeBlock']`. */
	exclude?: string[];
	/** The tone of a trigger's chips. The primary by default. */
	toneOf?: (trigger: string) => MentionTone;
};

/**
 * The kit's schema: every format of the composer, and a mention chip drawn with the Mention's
 * own token (`mentionTokenClass`), in its trigger's tone. The chip carries its look in the markup
 * that the schema writes, thus the editor, the server's paint of it and `Composer.Prose` draw the
 * same chip as `Mention.Textarea` does.
 */
export function createKitSchema({ exclude, toneOf = () => 'primary' }: KitSchemaOptions = {}) {
	return createComposerSchema({
		exclude,
		nodes: {
			mention: {
				...mentionNodeSpec,
				toDOM: (node: MentionNode) => {
					const [tag, attrs, text] = mentionNodeSpec.toDOM!(node) as [
						string,
						Record<string, string | undefined>,
						string
					];
					const tone = toneOf(String(node.attrs.trigger));
					return [tag, { ...attrs, class: mentionTokenClass(tone) }, text];
				}
			}
		}
	});
}
