import MiniSearch from 'minisearch';

let searchIndex = null;

export function buildSearchIndex(entries) {
  searchIndex = new MiniSearch({
    fields: ['title', 'authorText', 'abstract', 'keywordsText', 'journal', 'booktitle', 'publisher', 'conference'],
    storeFields: ['id'],
    searchOptions: {
      boost: { title: 3, authorText: 2, keywordsText: 1.5 },
      fuzzy: 0.2,
      prefix: true,
    },
  });

  const docs = entries.map((e) => ({
    ...e,
    authorText: (e.author || []).join(' '),
    keywordsText: (e.keywords || []).join(' '),
  }));

  searchIndex.addAll(docs);
  return searchIndex;
}

export function searchEntries(query) {
  if (!searchIndex || !query.trim()) return null;
  return searchIndex.search(query.trim());
}

export function filterEntries(entries, filters, searchResults) {
  let result = entries;

  // Apply search results (ranked)
  if (searchResults) {
    const idSet = new Set(searchResults.map((r) => r.id));
    const idOrder = new Map(searchResults.map((r, i) => [r.id, i]));
    result = result
      .filter((e) => idSet.has(e.id))
      .sort((a, b) => (idOrder.get(a.id) ?? 0) - (idOrder.get(b.id) ?? 0));
  }

  // Filter by author (case-insensitive substring match)
  if (filters.author) {
    const q = filters.author.toLowerCase();
    result = result.filter((e) =>
      (e.author || []).some((a) => a.toLowerCase().includes(q))
    );
  }

  // Filter by year range
  if (filters.yearStart) {
    result = result.filter((e) => e.year && e.year >= filters.yearStart);
  }
  if (filters.yearEnd) {
    result = result.filter((e) => e.year && e.year <= filters.yearEnd);
  }

  // Filter by type
  if (filters.types && filters.types.length > 0) {
    const typeSet = new Set(filters.types);
    result = result.filter((e) => typeSet.has(e.type));
  }

  // Filter by keywords
  if (filters.keywords && filters.keywords.length > 0) {
    const kwSet = new Set(filters.keywords.map((k) => k.toLowerCase()));
    result = result.filter((e) =>
      (e.keywords || []).some((k) => kwSet.has(k.toLowerCase()))
    );
  }

  // Filter by language
  if (filters.language) {
    result = result.filter((e) => e.language === filters.language);
  }

  return result;
}

export function sortEntries(entries, sortBy) {
  const sorted = [...entries];
  switch (sortBy) {
    case 'year-desc':
      return sorted.sort((a, b) => (b.year || 0) - (a.year || 0));
    case 'year-asc':
      return sorted.sort((a, b) => (a.year || 0) - (b.year || 0));
    case 'author':
      return sorted.sort((a, b) =>
        ((a.author || [])[0] || '').localeCompare(((b.author || [])[0] || ''))
      );
    case 'title':
      return sorted.sort((a, b) => (a.title || '').localeCompare((b.title || '')));
    default:
      return sorted;
  }
}
