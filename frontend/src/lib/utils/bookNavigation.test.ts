import { describe, expect, it } from 'vitest';
import { bookSearchHref } from './bookNavigation.js';

function query(href: string) {
	return new URL(href, 'http://localhost').searchParams.get('q');
}

describe('bookSearchHref', () => {
	it('encodes multi-word Cyrillic authors', () => {
		expect(query(bookSearchHref('author', 'Терри Пратчетт'))).toBe('author:"Терри Пратчетт"');
	});
	it('encodes tag punctuation and escapes quotes and backslashes', () => {
		expect(query(bookSearchHref('tag', 'A & B: "C" \\ D'))).toBe('tag:"A & B: \\"C\\" \\\\ D"');
	});
});
