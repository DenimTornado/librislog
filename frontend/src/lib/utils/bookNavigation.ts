export function bookSearchHref(field: 'author' | 'tag', value: string): string {
	const escaped = value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
	return '/search?q=' + encodeURIComponent(field + ':"' + escaped + '"');
}
