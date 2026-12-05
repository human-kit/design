<script lang="ts">
	import { LocaleProvider } from '@human-kit/ui/locale-provider';
	import * as Calendar from '@registry/ui/calendar';
</script>

<!-- The month, the weekdays and the first day of the week follow each locale; the arrows turn
     with a right-to-left page. -->
<div class="flex flex-wrap items-start justify-center gap-4">
	<LocaleProvider locale="es-CO">
		<Calendar.Root aria-label="Día de la cita" defaultValue="2026-11-20" />
	</LocaleProvider>
	<LocaleProvider locale="de-DE">
		<Calendar.Root aria-label="Termin" defaultValue="2026-11-20" />
	</LocaleProvider>
	<div dir="rtl">
		<LocaleProvider locale="ar-EG">
			<!-- Its short weekdays are whole words: the narrow ones fit the columns. -->
			<Calendar.Root aria-label="يوم الموعد" defaultValue="2026-11-20" weekdayStyle="narrow" />
		</LocaleProvider>
	</div>
</div>
