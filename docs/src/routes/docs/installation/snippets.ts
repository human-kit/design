// The code the page shows, also read by its server load, which colours it.
export const config = `{
	"registry": "https://design.human-kit.com/r",
	"css": "src/app.css",
	"aliases": {
		"lib": "$lib",
		"ui": "$lib/components/ui"
	}
}`;

export const usage = `<script lang="ts">
	import * as Button from '$lib/components/ui/button';
</script>

<Button.Root variant="outline">Save</Button.Root>`;

export const subpathUsage = `<script lang="ts">
	import * as Button from '#lib/components/ui/button/index.ts';
	import { provideLabels } from '#lib/labels.ts';
</script>`;
