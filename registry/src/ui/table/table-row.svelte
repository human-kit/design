<script lang="ts">
	import { Table as TablePrimitive } from '@human-kit/ui/table';
	import type { TableRowProps } from '@human-kit/ui/table';
	import { tableStyles as styles } from './styles';

	type Props = TableRowProps & {
		/**
		 * A row that comes and goes under another that opens (an embryo of a cycle, a row of a
		 * group): the table eases the rows around it into place instead of jumping.
		 */
		fold?: boolean;
	};

	let { fold = false, class: className, ...restProps }: Props = $props();
</script>

<TablePrimitive.Row
	data-fold-row={fold ? '' : undefined}
	class={styles.row({ class: className })}
	{...restProps}
/>
