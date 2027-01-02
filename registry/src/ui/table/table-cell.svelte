<script lang="ts">
	import { Table as TablePrimitive, useTableContext } from '@human-kit/ui/table';
	import type { TableCellProps } from '@human-kit/ui/table';
	import { getColumnNames } from './column-names';
	import { tableStyles as styles } from './styles';

	let { class: className, ...restProps }: TableCellProps = $props();

	const columns = getColumnNames();
	const table = useTableContext();

	// For a stacked table: the column's name, drawn before the value, and the role a footer's cell
	// has only as long as it is drawn as a cell.
	function label(cell: HTMLElement) {
		if (!cell.hasAttribute('role')) cell.setAttribute('role', 'gridcell');
		const id = table.getColumnLayoutAt((cell as HTMLTableCellElement).cellIndex).column?.id;
		const name = id && columns?.names.get(id);
		if (name) cell.dataset.label = name;
	}
</script>

<TablePrimitive.Cell
	class={styles.cell({ class: className })}
	{@attach columns?.stacked && label}
	{...restProps}
/>
