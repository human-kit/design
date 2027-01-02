<script lang="ts">
	import * as NavigationMenu from '@registry/ui/navigation-menu';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Snowflake from '@lucide/svelte/icons/snowflake';
	import Dna from '@lucide/svelte/icons/dna';
</script>

<NavigationMenu.Root aria-label="Services">
	<NavigationMenu.List>
		<NavigationMenu.Item>
			<NavigationMenu.Trigger>Treatments</NavigationMenu.Trigger>
			<NavigationMenu.Content class="sm:w-[28rem]">
				<div class="grid gap-1 sm:grid-cols-[10rem_1fr]">
					<NavigationMenu.Link
						href="#first-visit"
						featured
						description="45 minutes, in Rosario or online."
					>
						{#snippet media()}
							<span
								class="corner-control mb-auto block h-20 rounded-[calc(var(--control-radius,0.5rem)-2px)] bg-[linear-gradient(135deg,var(--tone-violet-soft),var(--tone-pink-soft)_55%,var(--tone-amber-soft))]"
							></span>
						{/snippet}
						First visit
					</NavigationMenu.Link>
					<div class="flex flex-col gap-px">
						<NavigationMenu.Link href="#fiv" icon={FlaskConical} description="In the laboratory">
							FIV
						</NavigationMenu.Link>
						<NavigationMenu.Link href="#iui" icon={Dna} description="Intrauterine">
							Insemination
						</NavigationMenu.Link>
						<NavigationMenu.Link href="#eggs" icon={Snowflake} description="For later">
							Egg freezing
						</NavigationMenu.Link>
					</div>
				</div>
			</NavigationMenu.Content>
		</NavigationMenu.Item>
		<NavigationMenu.Item>
			<NavigationMenu.Link href="#fees" active>Fees</NavigationMenu.Link>
		</NavigationMenu.Item>
	</NavigationMenu.List>
</NavigationMenu.Root>
