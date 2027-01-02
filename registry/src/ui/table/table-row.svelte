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

<!-- The roles a table's parts have by themselves, written out: the stacked form draws them as
	blocks, which some browsers then stop reading as a table. -->
<TablePrimitive.Row
	role="row"
	data-fold-row={fold ? '' : undefined}
	class={styles.row({ class: className })}
	{...restProps}
/>
