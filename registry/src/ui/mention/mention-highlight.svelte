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
</script>

<!--
	The layer of the tokens, behind the control's text. Its words are clear: only each token's
	chip shows, behind the same characters in the control. The primitive copies the control's
	type, padding and size onto it and keeps it on the control's scroll. With `matchesField` the
	layer's own classes stand for the control's until then, thus the chips are in their place in
	the server's HTML too.
-->
<MentionPrimitive.Highlight class={className} matchesField>
	{#snippet token(range, text)}<span
			data-mention-token=""
			data-trigger={range.token.trigger}
			data-selected={selected === range.start || undefined}
			class={mentionTokenClass(style.toneOf(range.token.trigger))}>{text}</span
		>{/snippet}
</MentionPrimitive.Highlight>
