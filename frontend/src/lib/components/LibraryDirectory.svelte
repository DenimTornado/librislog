<script lang="ts">
	import { onMount } from 'svelte';
	import { _ } from '#lib/i18n/index.js';
	import { api } from '#lib/api.js';
	import { bookSearchHref } from '#lib/utils/bookNavigation.js';
	import { groupAuthors, type AuthorEntry } from '#lib/utils/authorDirectory.js';
	import { ChevronRight, Search, Users, Tags } from '@lucide/svelte';

	let { kind }: { kind: 'author' | 'tag' } = $props();
	const titlePrefix = $derived(kind === 'author' ? 'authorsDirectory' : 'tagsDirectory');
	let entries = $state<AuthorEntry[]>([]);
	let query = $state('');
	let sortBy = $state<'name' | 'count'>('name');
	let loading = $state(true);
	let failed = $state(false);
	let active = true;
	const formatter = new Intl.NumberFormat();

	let visibleEntries = $derived.by(() => {
		const normalized = query.trim().toLocaleLowerCase();
		const filtered = entries.filter((author) => author.name.toLocaleLowerCase().includes(normalized));
		return sortBy === 'count' ? filtered.sort((a, b) => b.count - a.count ||
			a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })) : filtered;
	});

	async function loadEntries() {
		loading = true;
		failed = false;
		try {
			if (kind === 'author') {
				// Without a limit the existing API returns the entire authenticated library.
				const response = await api.books.list({ smart_sort: false });
				if (active) entries = groupAuthors(response.books);
			} else {
				// Use the existing tag endpoint and its exact per-tag usage counts.
				const gathered: AuthorEntry[] = [];
				const limit = 5000;
				let offset = 0;
				while (active) {
					const response = await api.tags.list({ limit, offset });
					gathered.push(...response.tags);
					offset += response.tags.length;
					if (!response.tags.length || offset >= response.total) break;
				}
				if (active) entries = gathered.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
			}
		} catch {
			if (active) failed = true;
		} finally {
			if (active) loading = false;
		}
	}

	onMount(() => {
		void loadEntries();
		return () => { active = false; };
	});
</script>

<section class="flex flex-col gap-4">
	<div class="flex flex-wrap items-center gap-3">
		<h1 class="text-xl font-bold">{$_(titlePrefix + '.title')} {#if !loading && !failed}<span class="text-sm font-normal text-base-content/50">({formatter.format(entries.length)})</span>{/if}</h1>
		<label class="input input-bordered input-sm flex items-center gap-2 flex-1 min-w-40">
			<Search class="w-4 h-4 text-base-content/50" />
			<input type="search" class="grow min-w-0" bind:value={query}
				placeholder={$_(titlePrefix + '.search')} aria-label={$_(titlePrefix + '.search')} />
		</label>
		<select class="select select-bordered select-sm" value={sortBy}
			onchange={(event) => sortBy = event.currentTarget.value === 'count' ? 'count' : 'name'}
			aria-label={$_(titlePrefix + '.sort')}>
			<option value="name">{$_('authorsDirectory.byName')}</option>
			<option value="count">{$_('authorsDirectory.byCount')}</option>
		</select>
	</div>

	{#if loading}
		<div class="flex justify-center py-16"><span class="loading loading-spinner loading-lg"></span></div>
	{:else if failed}
		<div class="text-center py-12">
			<p class="text-error">{$_(titlePrefix + '.error')}</p>
			<button class="btn btn-sm mt-4" onclick={loadEntries}>{$_('authorsDirectory.retry')}</button>
		</div>
	{:else if visibleEntries.length === 0}
		<div class="text-center py-12 text-base-content/50">
			{#if kind === 'tag'}<Tags class="w-10 h-10 mx-auto mb-2 opacity-50" />{:else}<Users class="w-10 h-10 mx-auto mb-2 opacity-50" />{/if}
			<p>{$_(titlePrefix + '.empty')}</p>
		</div>
	{:else}
		<ul class="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-2">
			{#each visibleEntries as author (author.name)}
				<li>
					<a href={bookSearchHref(kind, author.name)}
						class="flex items-center gap-3 p-3 bg-base-100 rounded-xl shadow-sm hover:shadow-md hover:text-primary transition-shadow">
						<span class="font-medium min-w-0 flex-1 break-words">{author.name}</span>
						<span class="text-xs text-base-content/60 whitespace-nowrap">{$_(author.count === 1 ? 'authorsDirectory.bookCountOne' : 'authorsDirectory.bookCountOther', { values: { count: formatter.format(author.count) } })}</span>
						<ChevronRight class="w-4 h-4 shrink-0 text-base-content/40" />
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>
