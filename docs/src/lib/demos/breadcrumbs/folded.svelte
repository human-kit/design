<script lang="ts">
	import * as Breadcrumbs from '@registry/ui/breadcrumbs';

	const trail = ['Clinics', 'North clinic', 'Laboratory', 'Embryology', 'Cycle 2'];
</script>

<Breadcrumbs.Root maxItems={3}>
	<Breadcrumbs.List>
		{#each trail as page, index (page)}
			<Breadcrumbs.Item>
				{#if index === trail.length - 1}
					<Breadcrumbs.Link current>{page}</Breadcrumbs.Link>
				{:else}
					<Breadcrumbs.Link href="#{index}">{page}</Breadcrumbs.Link>
					<Breadcrumbs.Separator />
				{/if}
			</Breadcrumbs.Item>
			{#if index === 0}<Breadcrumbs.Ellipsis />{/if}
		{/each}
	</Breadcrumbs.List>
</Breadcrumbs.Root>
