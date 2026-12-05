<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import * as Drawer from '@registry/ui/drawer';

	const results = [
		{ test: 'AMH', value: '2.4 ng/mL' },
		{ test: 'FSH', value: '6.1 mIU/mL' },
		{ test: 'LH', value: '4.8 mIU/mL' },
		{ test: 'Estradiol', value: '42 pg/mL' },
		{ test: 'Progesterone', value: '0.6 ng/mL' },
		{ test: 'Prolactin', value: '11 ng/mL' },
		{ test: 'TSH', value: '1.9 mIU/L' }
	];
</script>

<!-- It opens at 40% of the screen; a drag up takes it to its full height. -->
<Drawer.Root side="bottom" snapPoints={[0.4, 1]}>
	<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Lab results</Drawer.Trigger>
	<Drawer.Content side="bottom">
		<Drawer.Header>
			<Drawer.Title>Lab results</Drawer.Title>
			<Drawer.Description>Drawn on 12 November.</Drawer.Description>
		</Drawer.Header>
		<Drawer.Body>
			<ul class="flex flex-col">
				{#each results as result (result.test)}
					<li class="border-line text-body flex items-baseline justify-between border-b py-2">
						<span class="text-ink">{result.test}</span>
						<span class="text-ink-muted tabular-nums">{result.value}</span>
					</li>
				{/each}
			</ul>
		</Drawer.Body>
	</Drawer.Content>
</Drawer.Root>
