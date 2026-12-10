<script lang="ts">
	import ArrowDownUp from '@lucide/svelte/icons/arrow-down-up';
	import * as Menu from '@registry/ui/menu';

	let sort = $state('available');
</script>

<Menu.Root>
	<Menu.Trigger><ArrowDownUp /> Sort</Menu.Trigger>
	<Menu.Content>
		<Menu.RadioGroup bind:value={sort}>
			<Menu.GroupLabel>Sort by</Menu.GroupLabel>
			<Menu.RadioItem value="available">Available first</Menu.RadioItem>
			<Menu.RadioItem value="age-asc">Age: youngest first</Menu.RadioItem>
			<Menu.RadioItem value="age-desc">Age: oldest first</Menu.RadioItem>
			<Menu.RadioItem value="recent">Most recent</Menu.RadioItem>
		</Menu.RadioGroup>
	</Menu.Content>
</Menu.Root>
