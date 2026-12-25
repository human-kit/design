// The code the page shows, also read by its server load, which colours it.
export const override = `:root {
	--primary: oklch(0.55 0.2 260);
	--primary-hover: oklch(0.51 0.21 260);
	--primary-ink: oklch(0.47 0.2 260);
	--ring: oklch(0.55 0.2 260);
}

.dark {
	--primary-ink: oklch(0.78 0.12 260);
	--ring: oklch(0.7 0.15 260);
}`;

export const flagsHtml = `<!-- src/app.html: pill and squircle everywhere, glass on a phone only -->
<html lang="en" data-shape="pill" data-corners="squircle" data-material="touch:glass">`;

export const lookHtml = (look: string) =>
	`<html lang="en" data-material="glass"${look === 'material' ? '' : ` data-glass="${look}"`}>`;

export const lookCss = `/* A look is only token values: set any of them again, after the theme. */
:root {
	--glass-opacity: 78%;
	--glass-filter: blur(24px) saturate(180%);
}`;

export const flagsCss = `/* The same, in CSS alone: one switch per flag and per density, 0 or 1. */
:root {
	--pill-on-touch: 1;
	--pill-on-desktop: 1;
	--squircle-on-touch: 1;
	--squircle-on-desktop: 1;
	--glass-on-touch: 1;
	--glass-on-desktop: 0;
}`;

export const flagsSubtree = `<!-- A subtree takes a flag of its own, or takes it back out. -->
<section data-shape="default">
	<Button.Root>Square corners here</Button.Root>
</section>`;
