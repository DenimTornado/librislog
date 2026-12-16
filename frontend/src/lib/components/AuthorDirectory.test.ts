import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte';
import AuthorDirectory from './AuthorDirectory.svelte';

const list = vi.hoisted(() => vi.fn());
vi.mock('#lib/api.js', () => ({ api: { books: { list } } }));

describe('AuthorDirectory', () => {
	beforeEach(() => {
		list.mockReset();
		list.mockResolvedValue({ books: [
			{ id: 1, authors: ['Терри Пратчетт'], author: 'Терри Пратчетт' },
			{ id: 2, authors: ['Терри Пратчетт', 'Neil Gaiman'], author: 'Терри Пратчетт; Neil Gaiman' },
		], total: 2 });
	});

	it('shows authors and their counts, including coauthors', async () => {
		render(AuthorDirectory);
		const author = await screen.findByRole('link', { name: /Терри Пратчетт/ });
		expect(author).toHaveTextContent('2 books');
		expect(author).toHaveAttribute('href', '/search?q=' + encodeURIComponent('author:"Терри Пратчетт"'));
		expect(screen.getByRole('link', { name: /Neil Gaiman/ })).toHaveTextContent('1 book');
		await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'пратчетт' } });
		await waitFor(() => expect(screen.queryByRole('link', { name: /Neil Gaiman/ })).not.toBeInTheDocument());
		expect(author).toBeInTheDocument();
	});

	it('offers a retry on API failure', async () => {
		list.mockRejectedValueOnce(new Error('Network failed'));
		render(AuthorDirectory);
		await fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
		expect(await screen.findByRole('link', { name: /Neil Gaiman/ })).toBeInTheDocument();
	});
});
