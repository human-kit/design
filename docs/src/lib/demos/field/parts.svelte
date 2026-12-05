<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';

	const LIMIT = 40;
	let note = $state('');
</script>

<!-- The parts by hand, for a layout `Field` does not draw: a count on the label's line. -->
<div class="flex w-64 flex-col">
	<div class="mb-1 flex items-baseline justify-between">
		<Field.Label for="field-parts-note">Vial note</Field.Label>
		<Field.Description id="field-parts-note-count" aria-live="polite"
			>{note.length}/{LIMIT}</Field.Description
		>
	</div>
	<Input.Root
		id="field-parts-note"
		maxlength={LIMIT}
		aria-describedby="field-parts-note-count"
		bind:value={note}
	/>
</div>
