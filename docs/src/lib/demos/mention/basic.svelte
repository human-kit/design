<script lang="ts">
	import * as Mention from '@registry/ui/mention';
	import * as Avatar from '@registry/ui/avatar';
	import * as Button from '@registry/ui/button';

	const team = [
		{ id: 'lfernandez', label: 'Lucía Fernández', role: 'Design' },
		{ id: 'mgimenez', label: 'Martín Giménez', role: 'Engineering' },
		{ id: 'spereyra', label: 'Sofía Pereyra', role: 'Product' },
		{ id: 'tacosta', label: 'Tomás Acosta', role: 'Engineering' },
		{ id: 'vromero', label: 'Valentina Romero', role: 'Support' },
		{ id: 'jsosa', label: 'Joaquín Sosa', role: 'Sales' }
	];

	let comment = $state('');
</script>

<div class="flex w-full max-w-md flex-col items-end gap-2">
	<Mention.Root triggers={[{ char: '@', items: team }]}>
		<Mention.Textarea
			aria-label="Comment"
			placeholder="Write a comment, @ to mention someone"
			bind:value={comment}
		/>
		<Mention.Popup>
			<Mention.Empty />
			<Mention.List aria-label="Team">
				{#snippet children(person)}
					<Mention.Item item={person} description={person.role}>
						{#snippet icon()}<Avatar.Root name={person.label} size="sm" decorative />{/snippet}
						{person.label}
					</Mention.Item>
				{/snippet}
			</Mention.List>
		</Mention.Popup>
	</Mention.Root>
	<Button.Root disabled={comment.trim() === ''}>Comment</Button.Root>
</div>
