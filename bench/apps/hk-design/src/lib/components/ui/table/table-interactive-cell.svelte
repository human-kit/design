<script lang="ts">
	import { Table as TablePrimitive } from '@human-kit/ui/table';
	import type { TableInteractiveCellProps } from '@human-kit/ui/table';
	import { tableStyles as styles } from './styles';

	let { class: className, ...restProps }: TableInteractiveCellProps = $props();
</script>

<!-- A cell with controls of its own, as a row's menu: a control in it takes the pointer and the
	keys, and does not choose or open the row. Give it the `actions` look for a column of buttons. -->
<TablePrimitive.InteractiveCell class={styles.cell({ class: className })} {...restProps} />
