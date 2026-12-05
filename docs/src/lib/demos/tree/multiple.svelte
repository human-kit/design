<script lang="ts">
	import * as Tree from '@registry/ui/tree';
</script>

<Tree.Root
	aria-label="Permissions"
	class="w-64"
	selectionMode="multiple"
	selectionPropagation="descendants"
	defaultExpandedKeys={['records']}
	defaultSelectedKeys={['read']}
>
	<Tree.Item id="records" title="Medical records">
		<Tree.Item id="read" title="Read" />
		<Tree.Item id="edit" title="Edit" />
		<Tree.Item id="export" title="Export" />
	</Tree.Item>
	<Tree.Item id="billing" title="Billing">
		<Tree.Item id="invoices" title="Invoices" />
	</Tree.Item>
</Tree.Root>
