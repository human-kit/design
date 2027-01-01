<!-- eslint-disable-next-line @typescript-eslint/no-explicit-any -- a row is whatever the app gives as items, as in the primitive -->
<script lang="ts" generics="T = any">
	import { Mention as MentionPrimitive } from '@human-kit/ui/mention';
	import type { ComponentProps } from 'svelte';
	import { mentionPopupStyles as styles } from './mention-variants';
	import { markOverflow } from '@registry/lib/scroll-fade';

	let { class: className, ...restProps }: ComponentProps<typeof MentionPrimitive.List<T>> =
		$props();
</script>

<!-- The rows. Hidden while a search runs with nothing to show yet, so the loading line stands alone. -->
<MentionPrimitive.List
	class={styles.list({ class: className })}
	{...restProps}
	{@attach markOverflow}
/>
