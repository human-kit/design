// No imports: the ranking runs in the browser and, for its checks, in plain Node.

export type SearchKind = 'guide' | 'component' | 'section' | 'api';

export type SearchRecord = {
	id: string;
	kind: SearchKind;
	title: string;
	/** Parent page title for sections and API parts (e.g. "Dialog" for "Dialog › Content"). */
	parent?: string;
	href: string;
	/** Extra searchable text (description, section category, guidelines, prop names and notes). */
	body: string;
};

export type SearchGroup = {
	kind: SearchKind;
	label: string;
	items: SearchRecord[];
};

const GROUP_LABELS: Record<SearchKind, string> = {
	guide: 'Guides',
	component: 'Components',
	section: 'Sections',
	api: 'API reference'
};

const GENERIC_SECTIONS = new Set([
	'installation',
	'usage',
	'guidelines',
	'accessibility',
	'api reference'
]);

const MAX_RESULTS = 20;

export type Prepared = {
	record: SearchRecord;
	title: string;
	titleCompact: string;
	parent: string;
	parentCompact: string;
	body: string;
	genericSection: boolean;
};

let cache: Prepared[] | null = null;
let pending: Promise<Prepared[]> | null = null;

function normalize(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[-_./]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

function compact(value: string): string {
	return value.replace(/\s+/g, '');
}

export function prepare(records: SearchRecord[]): Prepared[] {
	return records.map((record) => {
		const title = normalize(record.title);
		const parent = record.parent ? normalize(record.parent) : '';
		return {
			record,
			title,
			titleCompact: compact(title),
			parent,
			parentCompact: compact(parent),
			body: normalize(record.body),
			genericSection: record.kind === 'section' && GENERIC_SECTIONS.has(title)
		};
	});
}

/** Fetches and caches the prerendered docs search index at `url` on first use. */
export function loadSearchIndex(url: string): Promise<Prepared[]> {
	if (cache) return Promise.resolve(cache);
	if (!pending) {
		pending = fetch(url)
			.then((response) => {
				if (!response.ok) throw new Error(`Search index failed (${response.status})`);
				return response.json() as Promise<SearchRecord[]>;
			})
			.then((records) => {
				cache = prepare(records);
				return cache;
			})
			.catch((error) => {
				pending = null;
				throw error;
			});
	}
	return pending;
}

function hasWordPrefix(text: string, term: string): boolean {
	const index = text.indexOf(term);
	if (index === -1) return false;
	if (index === 0 || text[index - 1] === ' ') return true;
	return text.includes(` ${term}`);
}

function scoreEntry(entry: Prepared, full: string, fullCompact: string, terms: string[]): number {
	let score = 0;
	let matchedSelf = false;
	let matchedParent = false;

	for (const term of terms) {
		const inTitle = entry.title.includes(term) || entry.titleCompact.includes(term);
		const inParent =
			entry.parent.length > 0 &&
			(entry.parent.includes(term) || entry.parentCompact.includes(term));
		const inBody = entry.body.includes(term);

		if (!inTitle && !inParent && !inBody) return 0;

		if (inTitle) {
			matchedSelf = true;
			if (entry.title === term || entry.titleCompact === term) score += 90;
			else if (entry.title.startsWith(term) || entry.titleCompact.startsWith(term)) score += 65;
			else if (hasWordPrefix(entry.title, term)) score += 50;
			else score += 32;
		} else if (inParent) {
			matchedParent = true;
			if (entry.parent === term || entry.parentCompact === term) score += 28;
			else if (entry.parent.startsWith(term) || entry.parentCompact.startsWith(term)) score += 18;
			else score += 10;
		}

		if (inBody) {
			if (!inParent || entry.genericSection === false) matchedSelf = true;
			score += hasWordPrefix(entry.body, term) ? 12 : 6;
		}
	}

	// Whole-query bonus so exact names ("Dialog", "Date Picker", "Morph") always lead.
	const isPage = entry.record.kind === 'component' || entry.record.kind === 'guide';
	if (entry.title === full || entry.titleCompact === fullCompact) {
		score += isPage ? 160 : 100;
	} else if (entry.title.startsWith(full) || entry.titleCompact.startsWith(fullCompact)) {
		score += isPage ? 90 : 50;
	} else if (entry.title.includes(full) || entry.titleCompact.includes(fullCompact)) {
		score += isPage ? 45 : 25;
	}

	if (isPage) score += 15;
	else if (entry.record.kind === 'section') score += 5;

	// When a generic section ("Installation", "Accessibility") only matched because its parent
	// page's name matched, let specific examples and API parts stand ahead of it.
	if (entry.genericSection && matchedParent && !matchedSelf) score -= 8;

	return score;
}

/** Ranks the index for `query`, caps at 20 hits and orders groups by their best match. */
export function searchIndex(entries: Prepared[], query: string): SearchGroup[] {
	const full = normalize(query);
	if (!full) return [];

	const fullCompact = compact(full);
	const terms = full.split(' ').filter(Boolean);
	if (terms.length === 0) return [];

	const scored: { record: SearchRecord; score: number }[] = [];
	for (const entry of entries) {
		const score = scoreEntry(entry, full, fullCompact, terms);
		if (score > 0) scored.push({ record: entry.record, score });
	}

	scored.sort((a, b) => b.score - a.score);
	const top = scored.slice(0, MAX_RESULTS);

	const grouped = new Map<SearchKind, { best: number; items: SearchRecord[] }>();
	for (const hit of top) {
		const existing = grouped.get(hit.record.kind);
		if (existing) existing.items.push(hit.record);
		else grouped.set(hit.record.kind, { best: hit.score, items: [hit.record] });
	}

	return [...grouped.entries()]
		.sort((a, b) => b[1].best - a[1].best)
		.map(([kind, { items }]) => ({ kind, label: GROUP_LABELS[kind], items }));
}
