<script lang="ts">
	import * as Popover from '@registry/ui/popover';
	import Info from '@lucide/svelte/icons/info';
</script>

<div class="text-body text-ink flex items-center gap-1">
	<span>AMH 1.8 ng/mL</span>
	<Popover.Root>
		<Popover.Trigger variant="ghost" size="icon-sm" aria-label="About AMH">
			<Info aria-hidden="true" />
		</Popover.Trigger>
		<Popover.Content placement="bottom">
			<Popover.Header>
				<Popover.Title>Anti-Müllerian hormone</Popover.Title>
				<Popover.Description>
					An estimate of the ovarian reserve. Between 1.0 and 3.5 ng/mL is the usual range at this
					age.
				</Popover.Description>
			</Popover.Header>
		</Popover.Content>
	</Popover.Root>
</div>
