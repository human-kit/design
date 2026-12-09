<script lang="ts">
	import * as Button from '@registry/ui/button';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
</script>

<div class="flex flex-wrap items-center gap-3">
	<Button.Root href="#invoices">Open invoices</Button.Root>
	<Button.Root href="#invoices" variant="outline">Export<ArrowRight /></Button.Root>
	<Button.Root href="#invoices" variant="ghost">Settings</Button.Root>
	<Button.Root href="#invoices" variant="link">Read the guide</Button.Root>
	<Button.Root href="#invoices" variant="outline" disabled>Archived</Button.Root>
</div>
