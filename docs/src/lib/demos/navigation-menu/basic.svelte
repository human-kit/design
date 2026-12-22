<script lang="ts">
	import * as NavigationMenu from '@registry/ui/navigation-menu';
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
							<!-- A blastocyst, day five: drawn in the theme's tones, so it turns with the dark. -->
							<span
								class="mb-auto block h-24 overflow-hidden rounded-[calc(var(--control-radius,0.5rem)-2px)] bg-[linear-gradient(135deg,var(--tone-violet-soft),var(--tone-pink-soft)_55%,var(--tone-amber-soft))]"
							>
								<svg
									viewBox="0 0 160 96"
									preserveAspectRatio="xMidYMid meet"
									class="size-full"
									aria-hidden="true"
								>
									<circle cx="80" cy="48" r="40" fill="var(--tone-violet-solid)" opacity="0.12" />
									<circle
										cx="80"
										cy="48"
										r="34"
										fill="none"
										stroke="var(--tone-violet-solid)"
										stroke-width="3"
										opacity="0.45"
									/>
									<g fill="var(--tone-pink-solid)">
										<circle cx="92" cy="40" r="13" opacity="0.55" />
										<circle cx="84" cy="56" r="10" opacity="0.4" />
										<circle cx="99" cy="54" r="7" opacity="0.6" />
									</g>
									<g fill="none" stroke="var(--tone-violet-solid)" stroke-width="1.5" opacity="0.5">
										<circle cx="62" cy="36" r="9" />
										<circle cx="58" cy="55" r="11" />
										<circle cx="73" cy="70" r="7" />
										<circle cx="76" cy="27" r="7" />
									</g>
								</svg>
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
