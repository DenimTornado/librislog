import type { Book } from '#lib/types.js';

export interface AuthorEntry {
	name: string;
	count: number;
}

export function groupAuthors(books: Pick<Book, 'id' | 'authors' | 'author'>[]): AuthorEntry[] {
	const authors = new Map<string, Set<number>>();
	for (const book of books) {
		const names = book.authors?.length ? book.authors : [book.author ?? ''];
		for (const rawName of names) {
			const name = rawName.trim();
			if (!name) continue;
			if (!authors.has(name)) authors.set(name, new Set());
			authors.get(name)!.add(book.id);
		}
	}
	return [...authors.entries()]
		.map(([name, ids]) => ({ name, count: ids.size }))
		.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
}
