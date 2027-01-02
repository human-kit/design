import { def } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: { type: 'none', reason: 'A static list of events.' },
	hk: {
		imports: [ns('Timeline', 'timeline')],
		markup: `<Timeline.Root class="max-w-md">
	<Timeline.Item title="Embryo transfer {tick}" time="26 Nov, 9:30" datetime="2026-11-26T09:30" tone="green">
		One blastocyst, day 5, grade 4AA.
	</Timeline.Item>
	<Timeline.Item title="Thawing" time="26 Nov, 7:45" datetime="2026-11-26T07:45" tone="blue">
		Survived the thaw, fully re-expanded.
	</Timeline.Item>
	<Timeline.Item title="Consent signed" time="20 Nov" datetime="2026-11-20" />
</Timeline.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no timeline.' },
	'shadcn-react': { na: 'shadcn ships no timeline.' },
	mui: {
		imports: [def('Timeline', '@mui/lab/Timeline'), def('TimelineConnector', '@mui/lab/TimelineConnector'), def('TimelineContent', '@mui/lab/TimelineContent'), def('TimelineDot', '@mui/lab/TimelineDot'), def('TimelineItem', '@mui/lab/TimelineItem'), def('TimelineSeparator', '@mui/lab/TimelineSeparator')],
		markup: `<Timeline sx={{ maxWidth: 448 }}>
	<TimelineItem>
		<TimelineSeparator><TimelineDot color="success" /><TimelineConnector /></TimelineSeparator>
		<TimelineContent>Embryo transfer {tick}, 26 Nov 9:30. One blastocyst, day 5, grade 4AA.</TimelineContent>
	</TimelineItem>
	<TimelineItem>
		<TimelineSeparator><TimelineDot color="info" /><TimelineConnector /></TimelineSeparator>
		<TimelineContent>Thawing, 26 Nov 7:45. Survived the thaw, fully re-expanded.</TimelineContent>
	</TimelineItem>
	<TimelineItem>
		<TimelineSeparator><TimelineDot /></TimelineSeparator>
		<TimelineContent>Consent signed, 20 Nov.</TimelineContent>
	</TimelineItem>
</Timeline>`
	}
};
