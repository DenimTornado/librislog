import { describe, expect, it } from 'vitest';
import { groupAuthors } from './authorDirectory.js';

describe('groupAuthors', () => {
	it('groups separate coauthors and counts unique books', () => {
		expect(groupAuthors([
			{ id: 1, authors: ['Zed', 'Alice', 'Alice'], author: 'Zed; Alice' },
			{ id: 2, authors: ['Alice'], author: 'Alice' },
			{ id: 3, authors: [], author: 'Bob' },
			{ id: 4, authors: [], author: null }
		])).toEqual([{ name: 'Alice', count: 2 }, { name: 'Bob', count: 1 }, { name: 'Zed', count: 1 }]);
	});
});
