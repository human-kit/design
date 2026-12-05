/**
 * The key of a block of code in the map of HTML that a page's server load colours: the same
 * text in the same language gives the same key on the server and in the browser.
 */
export const codeKey = (code: string, lang?: string) => `${lang ?? ''}|${code}`;
