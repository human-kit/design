<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as TagsInput from '@registry/ui/tags-input';

	let emails = $state(['martina.gomez@clinica.com.ar']);
</script>

<div class="w-80">
	<Field.Root label="Invite by email" description="Paste a list, or press Enter after each one.">
		{#snippet children(control)}
			<TagsInput.Root
				{...control}
				placeholder="nombre@clinica.com.ar"
				clearable
				addOnBlur
				max={5}
				delimiters={[',', ';', ' ']}
				normalize={(email) => email.trim().toLowerCase()}
				validate={(email) => /^\S+@\S+\.\S+$/.test(email) || `${email} is not an email address`}
				bind:value={emails}
			/>
		{/snippet}
	</Field.Root>
</div>
