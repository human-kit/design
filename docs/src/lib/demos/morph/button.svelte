<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import * as Button from '@registry/ui/button';
	import * as Morph from '@registry/ui/morph';

	type SaveState = 'idle' | 'saving' | 'saved';

	let state = $state<SaveState>('idle');
	let timer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => () => clearTimeout(timer));

	function save() {
		if (state === 'saving') return;
		clearTimeout(timer);
		if (state === 'saved') {
			state = 'idle';
			return;
		}
		state = 'saving';
		timer = setTimeout(() => {
			state = 'saved';
			timer = setTimeout(() => (state = 'idle'), 1800);
		}, 900);
	}
</script>

<Morph.Root watch={state}>
	<Button.Root
		variant={state === 'saved' ? 'outline' : 'default'}
		icon={state === 'saved' ? Check : undefined}
		pending={state === 'saving'}
		onclick={save}
	>
		{#if state === 'saved'}
			Saved
		{:else}
			Save changes
		{/if}
	</Button.Root>
</Morph.Root>
