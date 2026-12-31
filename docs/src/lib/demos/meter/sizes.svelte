<script lang="ts">
	import * as Meter from '@registry/ui/meter';
</script>

<div class="flex flex-wrap items-center gap-6">
	<Meter.Circle aria-label="Battery" value={18} low={20} high={80} optimum={100} size="sm" />
	<Meter.Circle aria-label="Battery" value={55} low={20} high={80} optimum={100} />
	<Meter.Circle aria-label="Battery" value={92} low={20} high={80} optimum={100} size="lg" />
	<Meter.Circle label="Seats taken" value={64} size="xl" />
</div>
