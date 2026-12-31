<!--
	A fixture for the end-to-end tests, not a page of the docs: a long sheet to drag, a panel with
	no curtain beside a page that stays usable, and a dialog and a popover that say what takes the
	focus as a sheet.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Button from '@registry/ui/button';
	import { buttonVariants } from '@registry/ui/button';
	import * as Dialog from '@registry/ui/dialog';
	import * as Drawer from '@registry/ui/drawer';
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import * as Popover from '@registry/ui/popover';

	const visits = Array.from({ length: 150 }, (_, index) => index + 1);
	const sides = ['top', 'right', 'bottom', 'left'] as const;

	let presses = $state(0);
	let note = $state<HTMLElement | null>(null);
	// The tests wait for it: a press before hydration opens nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-col items-start gap-4 p-6" data-hydrated={hydrated || undefined}>
	<p data-testid="presses">Presses: {presses}</p>
	<Button.Root variant="outline" onclick={() => presses++}>Count a press</Button.Root>

	<div class="flex flex-wrap gap-2">
		<Drawer.Root side="bottom">
			<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Long sheet</Drawer.Trigger>
			<Drawer.Content side="bottom">
				<Drawer.Header>
					<Drawer.Title>Visit history</Drawer.Title>
				</Drawer.Header>
				<Drawer.Body>
					{#each visits as visit (visit)}
						<p><span>Visit {visit}</span> · <span>Sede Rosario</span></p>
					{/each}
				</Drawer.Body>
			</Drawer.Content>
		</Drawer.Root>

		{#each sides as side (side)}
			<Drawer.Root {side} snapPoints={[0.5, 1]} defaultSnapPoint={0.5}>
				<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Snap {side}</Drawer.Trigger>
				<Drawer.Content {side}>
					<Drawer.Header>
						<Drawer.Title>Snap {side}</Drawer.Title>
					</Drawer.Header>
					<Drawer.Body>
						{#each visits as visit (visit)}
							<p>Visit {visit}</p>
						{/each}
					</Drawer.Body>
				</Drawer.Content>
			</Drawer.Root>
		{/each}

		<Drawer.Root side="right" modal={false} shouldCloseOnInteractOutside={false}>
			<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Side panel</Drawer.Trigger>
			<Drawer.Content side="right" size="sm" curtain={false}>
				<Drawer.Header>
					<Drawer.Title>Lucía Fernández</Drawer.Title>
				</Drawer.Header>
				<Drawer.Body>
					<p>The page behind stays in use.</p>
					<Drawer.Root side="bottom">
						<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Discharge</Drawer.Trigger
						>
						<Drawer.Content side="bottom">
							<Drawer.Header>
								<Drawer.Title>Discharge the patient</Drawer.Title>
							</Drawer.Header>
							<Drawer.Body>
								<Drawer.Root side="bottom">
									<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}
										>Reason</Drawer.Trigger
									>
									<Drawer.Content side="bottom">
										<Drawer.Header>
											<Drawer.Title>Reason for discharge</Drawer.Title>
										</Drawer.Header>
									</Drawer.Content>
								</Drawer.Root>
							</Drawer.Body>
						</Drawer.Content>
					</Drawer.Root>
				</Drawer.Body>
			</Drawer.Content>
		</Drawer.Root>
	</div>

	<div class="flex flex-wrap gap-2">
		<Dialog.Root>
			<Dialog.Trigger class={buttonVariants({})}>Read the record</Dialog.Trigger>
			<Dialog.Content sheetFocus={() => note}>
				<Dialog.Header>
					<Dialog.Title>Record</Dialog.Title>
				</Dialog.Header>
				<Dialog.Body>
					<p bind:this={note} tabindex="-1">Control in Córdoba on Tuesday.</p>
					<Field.Root label="Full name">
						{#snippet children(control)}
							<Input.Root {...control} />
						{/snippet}
					</Field.Root>
				</Dialog.Body>
			</Dialog.Content>
		</Dialog.Root>

		<Popover.Root>
			<Popover.Trigger>Read the coverage</Popover.Trigger>
			<Popover.Content sheetFocus="[data-note]">
				<Popover.Header>
					<Popover.Title>OSDE 310</Popover.Title>
				</Popover.Header>
				<p data-note tabindex="-1">Valid until 31/03/2027.</p>
				<Field.Root label="Member number">
					{#snippet children(control)}
						<Input.Root {...control} />
					{/snippet}
				</Field.Root>
			</Popover.Content>
		</Popover.Root>
	</div>
</main>
