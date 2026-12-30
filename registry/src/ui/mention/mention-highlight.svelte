<script lang="ts">
	import { Mention as MentionPrimitive } from '@human-kit/ui/mention';
	import { getMentionStyle } from './mention-context';
	import { mentionTokenClass } from './mention-variants';

	type Props = {
		class?: string;
		/** The start of the token the selection covers whole, if any. */
		selected: number | null;
	};

	let { class: className, selected }: Props = $props();

	const style = getMentionStyle();

	// The primitive hides the layer in the server's HTML until it can copy the control's styles.
	// Here the layer has the control's own classes, thus the chips are in their place from the start.
	const inBrowser = typeof document !== 'undefined';
</script>

<!--
	The layer of the tokens, behind the control's text. Its words are clear: only each token's
	chip shows, behind the same characters in the control. The primitive copies the control's
	type, padding and size onto it and keeps it on the control's scroll.
-->
<MentionPrimitive.Highlight class={className} syncStyles={inBrowser}>
	{#snippet token(range, text)}<span
			data-mention-token=""
			data-trigger={range.token.trigger}
			data-selected={selected === range.start || undefined}
			class={mentionTokenClass(style.toneOf(range.token.trigger))}>{text}</span
		>{/snippet}
</MentionPrimitive.Highlight>
