<script lang="ts">
	import * as NavigationMenu from '@registry/ui/navigation-menu';
	import Baby from '@lucide/svelte/icons/baby';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Snowflake from '@lucide/svelte/icons/snowflake';
	import Dna from '@lucide/svelte/icons/dna';
	import Users from '@lucide/svelte/icons/users';
	import Microscope from '@lucide/svelte/icons/microscope';
	import MapPin from '@lucide/svelte/icons/map-pin';
</script>

<NavigationMenu.Root aria-label="Clinic">
	<NavigationMenu.List>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Treatments</NavigationMenu.Trigger>
			<NavigationMenu.Content class="w-[30rem]">
				<div class="grid gap-1 sm:grid-cols-[11rem_1fr]">
					<NavigationMenu.Link
						href="#first-visit"
						featured
						description="45 minutes, in Rosario or online."
					>
						{#snippet media()}
							<span
								class="bg-ink/6 mb-auto grid min-h-20 place-items-center rounded-[calc(var(--control-radius,0.5rem)-2px)]"
							>
								<Baby class="size-8" aria-hidden="true" />
							</span>
						{/snippet}
						First visit
					</NavigationMenu.Link>
					<div class="flex flex-col gap-px">
						<NavigationMenu.Link
							href="#fiv"
							icon={FlaskConical}
							description="In vitro fertilisation"
						>
							FIV
						</NavigationMenu.Link>
						<NavigationMenu.Link href="#iui" icon={Dna} description="Intrauterine insemination">
							Insemination
						</NavigationMenu.Link>
						<NavigationMenu.Link
							href="#eggs"
							icon={Snowflake}
							description="Keep your eggs for later"
						>
							Egg freezing
						</NavigationMenu.Link>
					</div>
				</div>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Clinic</NavigationMenu.Trigger>
			<NavigationMenu.Content>
				<NavigationMenu.Link href="#team" icon={Users} description="Eleven doctors, two shifts">
					Team
				</NavigationMenu.Link>
				<NavigationMenu.Link href="#laboratory" icon={Microscope} description="Open every day">
					Laboratory
				</NavigationMenu.Link>
				<NavigationMenu.Link href="#visit" icon={MapPin} description="Córdoba 1452, Rosario">
					Find us
				</NavigationMenu.Link>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Link href="#fees">Fees</NavigationMenu.Link>
		</NavigationMenu.Item>
	</NavigationMenu.List>
</NavigationMenu.Root>
