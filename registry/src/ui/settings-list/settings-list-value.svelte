<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { settingsListVariants } from './settings-list-variants';

	type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class'> & { class?: string };

	let { class: className, children, ...restProps }: Props = $props();

	const styles = settingsListVariants();
</script>

<!-- A value that is read, not changed here: the muted ink, at the end of its row. -->
<span class={styles.value({ class: className })} {...restProps}>{@render children?.()}</span>
