/** The site of an address without its `www.`: what a chip names. The address itself if it is not one. */
export function domainOf(url: string) {
	try {
		return new URL(url).hostname.replace(/^www\./, '');
	} catch {
		return url;
	}
}

/** The path of an address after its site, without a lone `/`. */
export function pathOf(url: string) {
	try {
		const { pathname } = new URL(url);
		return pathname === '/' ? '' : pathname;
	} catch {
		return '';
	}
}
