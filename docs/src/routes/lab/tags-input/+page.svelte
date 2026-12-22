<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import * as TagsInput from '@registry/ui/tags-input';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';
	import { onMount } from 'svelte';

	const some = ['FIV', 'Ovodonación'];
	const many = [
		'Fertilidad',
		'Genética',
		'Andrología',
		'Embriología',
		'Endocrinología',
		'Ecografía'
	];

	let tags = $state(['FIV', 'Ovodonación']);
	let sent = $state('');
	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main class="mx-auto flex max-w-2xl flex-col gap-4 p-4" data-hydrated={hydrated || undefined}>
	<form
		class="flex flex-col gap-2"
		onsubmit={(event) => {
			event.preventDefault();
			sent = new FormData(event.currentTarget).getAll('topics').join('|');
		}}
	>
		<Field.Root label="Topics" description="Enter or a comma ends a tag.">
			{#snippet children(control)}
				<TagsInput.Root
					{...control}
					name="topics"
					placeholder="Add a topic"
					clearable
					bind:value={tags}
				/>
			{/snippet}
		</Field.Root>
		<button type="submit" class="self-start">Send</button>
		<output data-testid="sent">{sent}</output>
	</form>

	{#each fieldSizes as size (size)}
		<div class="grid grid-cols-2 gap-3" data-testid={size}>
			{#each fieldVariants as variant (variant)}
				<div class="flex flex-col gap-1">
					<Input.Root aria-label="Input {variant}" {variant} {size} value="Input" />
					<TagsInput.Root aria-label="Empty {variant}" {variant} {size} placeholder="Add a tag" />
					<TagsInput.Root
						aria-label="Tags {variant}"
						{variant}
						{size}
						clearable
						defaultValue={some}
					/>
				</div>
			{/each}
		</div>
	{/each}

	<div class="flex w-72 flex-col gap-2" data-testid="states">
		<TagsInput.Root aria-label="Wrapping" clearable defaultValue={many} />
		<TagsInput.Root aria-label="Invalid" invalid defaultValue={some} />
		<TagsInput.Root aria-label="Read only" readonly clearable defaultValue={some} />
		<TagsInput.Root aria-label="Disabled" disabled clearable defaultValue={some} />
		<TagsInput.Root aria-label="Editable" editable defaultValue={some} />
		<TagsInput.Root aria-label="Limited" max={2} defaultValue={some} />
	</div>
</main>
