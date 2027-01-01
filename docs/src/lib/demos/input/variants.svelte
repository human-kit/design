<script lang="ts">
	import * as Input from '@registry/ui/input';
</script>

<div class="text-body grid w-72 grid-cols-[6rem_1fr] items-center gap-x-3 gap-y-4">
	<label for="input-outline" class="text-ink-muted">Outline</label>
	<Input.Root id="input-outline" variant="outline" placeholder="Supplier" />
	<label for="input-filled" class="text-ink-muted">Filled</label>
	<Input.Root id="input-filled" placeholder="Supplier" />
	<label for="input-ghost" class="text-ink-muted">Ghost</label>
	<Input.Root id="input-ghost" variant="ghost" value="Edit in place" />
	<label for="input-underline" class="text-ink-muted">Underline</label>
	<Input.Root id="input-underline" variant="underline" placeholder="Supplier" />
</div>
