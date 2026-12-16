import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte';
import LibraryDirectory from './LibraryDirectory.svelte';

const { tags, books } = vi.hoisted(() => ({ tags: vi.fn(), books: vi.fn() }));
vi.mock('#lib/api.js', () => ({ api: { tags: { list: tags }, books: { list: books } } }));

describe('LibraryDirectory tags', () => {
	beforeEach(() => {
		tags.mockReset();
		books.mockReset();
		tags.mockResolvedValue({ tags: [
			{ name: 'Фэнтези', count: 15 },
			{ name: 'Сварог', count: 6 },
			{ name: 'Киберпанк', count: 1 }
		], total: 3 });
	});

	it('loads the tag endpoint, shows counts, links and sorts/filters', async () => {
		render(LibraryDirectory, { props: { kind: 'tag' } });
		const fantasy = await screen.findByRole('link', { name: /Фэнтези/ });
		expect(fantasy).toHaveTextContent('15 books');
		expect(fantasy).toHaveAttribute('href', '/search?q=' + encodeURIComponent('tag:"Фэнтези"'));
		expect(screen.getByRole('link', { name: /Киберпанк/ })).toHaveTextContent('1 book');
		expect(books).not.toHaveBeenCalled();
		expect(screen.getAllByRole('link')[0]).toHaveTextContent('Киберпанк');
		await fireEvent.change(screen.getByRole('combobox'), { target: { value: 'count' } });
		await waitFor(() => expect(screen.getAllByRole('link')[0]).toHaveTextContent('Фэнтези'));
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'сварог' } });
		await waitFor(() => expect(screen.getAllByRole('link')).toHaveLength(1));
		expect(screen.getByRole('link', { name: /Сварог/ })).toBeInTheDocument();
	});

	it('gets additional pages when tags exceed a single response', async () => {
		tags.mockResolvedValueOnce({ tags: [{ name: 'A', count: 1 }], total: 2 });
		tags.mockResolvedValueOnce({ tags: [{ name: 'B', count: 2 }], total: 2 });
		render(LibraryDirectory, { props: { kind: 'tag' } });
		expect(await screen.findByRole('link', { name: /B/ })).toBeInTheDocument();
		expect(tags).toHaveBeenNthCalledWith(2, { limit: 5000, offset: 1 });
	});

	it('can retry loading tags after an error', async () => {
		tags.mockRejectedValueOnce(new Error('Network failed'));
		render(LibraryDirectory, { props: { kind: 'tag' } });
		await fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
		expect(await screen.findByRole('link', { name: /Сварог/ })).toBeInTheDocument();
	});
});
